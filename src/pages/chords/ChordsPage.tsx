import { useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { BuildingBlocks } from '../../components/BuildingBlocks/BuildingBlocks'
import { ChordDiagram } from '../../components/ChordDiagram/ChordDiagram'
import { Choices } from '../../components/Choices/Choices'
import { IntervalCard } from '../../components/IntervalCard/IntervalCard'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { useExplore } from '../../explore/ExploreContext'
import {
  CHORDS, chordType, findVoicings, fretCount, gapName, keysWithChord, lowestFret, midiAt, pitchClassAt, rootNameFor, spell,
  plainLabel, rootMidi, toneColorVar, toneHertz, toneName, voicingKeys, voicingPositions, voicingText, type ChordGroup, type FretPosition, type SpelledTone,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { fillText } from '../shared/fillText'
import { keepInView } from '../shared/keepInView'
import { changeSentence, listWords } from '../shared/sentences'
import { describeNote, toneMarks } from '../shared/toneMarks'
import { CHORD_COPY, TONE_ROLES } from './chordCopy'

const GROUPS: { id: ChordGroup; label: string }[] = [
  { id: 'triad', label: 'Basics' },
  { id: 'seventh', label: 'Sevenths' },
  { id: 'colour', label: 'Colours' },
]

/** Any chord: where it is on the neck, what it's made of and why, and how to play it. */
export function ChordsPage() {
  const { selection } = useExplore()
  // The key resets the chosen shape and clicked note whenever the chord changes.
  return <ChordView key={`${selection.root}-${selection.chord}`} />
}

function ChordView() {
  const { selection, select, hrefTo } = useExplore()
  const { settings } = useSettings()
  const play = useSound()
  const playNotes = usePlayNotes()
  const [shapeIndex, setShapeIndex] = useState<number | null>(null)
  const [clicked, setClicked] = useState<FretPosition | null>(null)

  const type = chordType(selection.chord)
  const tones = spell(selection.root, type.tones, settings.accidental)
  const rootName = tones[0]!.name
  const title = `${rootName} ${type.name}`
  const symbol = rootName + type.symbol
  const copy = CHORD_COPY[type.id]
  const parent = type.parent && chordType(type.parent)
  const voicings = findVoicings(selection.root, type.id, settings.frets)
  // The neck can get shorter while a high shape is selected.
  const shape = shapeIndex === null ? undefined : voicings[shapeIndex]
  const marks = toneMarks({ tones, frets: settings.frets, labels: settings.labels, focus: shape && voicingKeys(shape) })
  const keys = keysWithChord(selection.root, type.id, settings.accidental)
  const firstShape = voicings[0]!

  function onPositionClick(pos: FretPosition) {
    setClicked(pos)
    play(midiAt(pos))
  }

  function pickShape(i: number) {
    setClicked(null)
    setShapeIndex(i === shapeIndex ? null : i)
    if (i !== shapeIndex) playNotes(voicingPositions(voicings[i]!).map(midiAt))
  }

  const caption = clicked
    ? describeNote(pitchClassAt(clicked), tones, title)
    : shape
      ? `One way to play ${symbol}: ${voicingText(shape)}, from low E to high e. The faint dots are the same notes elsewhere.`
      : `Every ${listWords(tones.map((t) => t.name))} on the neck. Pick a shape below to see one way to play them together.`

  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>{title}</h2>
          <span className="page-title__symbol">{symbol}</span>
          <p>{copy.idea}</p>
        </div>
        <RootPicker
          root={selection.root}
          onPick={(root) => select({ root })}
          nameOf={(pc) => rootNameFor(pc, type.tones, settings.accidental)}
        />
        <div className="page-controls">
          {GROUPS.map((g) => (
            <Choices
              key={g.id}
              label={g.label}
              options={CHORDS.filter((c) => c.group === g.id)}
              value={type.id}
              onPick={(chord) => select({ chord })}
            />
          ))}
        </div>
      </div>

      <BoardBand marks={marks} onPositionClick={onPositionClick} label={`Fretboard showing ${title}`} caption={caption} onReset={shape && (() => setShapeIndex(null))} />

      <div className="wrap page-body">
        <section className="page-body__wide">
          <h3>What it's made of</h3>
          <BuildingBlocks tones={tones} kind="chord" root={selection.root} />
          <p className="mute" style={{ marginTop: 14 }}>
            Hz (hertz) is how many times per second the string swings. More swings sound higher. New to this? Start with{' '}
            <a href={hrefTo({ page: 'intervals' })}>why notes fit together</a>.
          </p>
        </section>

        <section className="page-body__wide">
          <h3>How to build it</h3>
          <p>
            Start on <b>{rootName}</b>.{' '}
            {tones.slice(1).map((t, i) => {
              const gap = t.semitones - tones[i]!.semitones
              return (
                <span key={t.label}>
                  {i === 0 ? 'Count up' : 'Then go up'} {fretCount(gap)} ({gapName(gap)}) to <b>{t.name}</b>
                  {i === 0 ? '. ' : `, which is ${t.semitones} above ${rootName}: the ${toneName(t.label)}. `}
                </span>
              )
            })}
          </p>
          <NoteRuler tones={tones} />
          <p className="mute">The numbers count frets up from {rootName}. On one string, you could play it exactly like this.</p>
        </section>

        <section className="page-body__wide">
          <h3>Why these notes together</h3>
          {copy.why.map((text) => (
            <p key={text}>{fillText(text, rootName, selection.root)}</p>
          ))}
          {parent && (
            <p>
              <b>
                From <a href={hrefTo({ chord: parent.id })}>{rootName + parent.symbol}</a> to {symbol}:
              </b>{' '}
              {changeSentence(parent.tones, tones)}
            </p>
          )}
        </section>

        <section className="page-body__wide">
          <h3>Every distance in this chord, explained</h3>
          <p>
            A chord is only as calm or tense as the distances inside it. First each note measured from the root {rootName}, then
            the gaps between neighbours.
          </p>
          <div className="interval-grid">
            {tones.slice(1).map((t) => (
              <IntervalCard
                key={t.label}
                lowName={rootName}
                lowMidi={rootMidi(selection.root)}
                lowHertz={toneHertz(selection.root, 0)}
                label={t.label}
                lowColor={toneColorVar('1')}
                highColor={toneColorVar(t.label)}
                role={
                  <>
                    <b>Its job here.</b> {TONE_ROLES[t.label]}
                  </>
                }
              />
            ))}
            {otherGaps(tones).map(({ low, high, label }) => (
              <IntervalCard
                key={`${low.label}-${high.label}`}
                lowName={low.name}
                lowMidi={rootMidi(selection.root) + low.semitones}
                lowHertz={toneHertz(selection.root, low.semitones)}
                label={label}
                lowColor={toneColorVar(low.label)}
                highColor={toneColorVar(high.label)}
                role={`This is the gap between the ${low.label} and the ${high.label} of the chord.`}
              />
            ))}
          </div>
        </section>

        <section className="page-body__wide">
          <h3>Shapes to play</h3>
          <p className="mute">
            Pick one to see it on the neck. Each is named after the open chord it comes from: slide that shape up, and your
            finger or a barre takes over from the nut.
          </p>
          <div className="card-row" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {voicings.map((v, i) => (
              <button
                key={voicingText(v)}
                type="button"
                className="card"
                aria-pressed={i === shapeIndex}
                aria-label={`${symbol}, ${v.family} shape, ${voicingText(v)}`}
                onClick={(e) => {
                  pickShape(i)
                  keepInView(e.currentTarget)
                }}
              >
                <ChordDiagram voicing={v} tones={tones} />
                <b>{v.family} shape</b>
                <small>{v.open ? 'open strings' : `from fret ${lowestFret(v)}`}</small>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3>Where you'll meet it</h3>
          <p>{copy.where}</p>
          {keys.length > 0 && (
            <p>
              {symbol} belongs to{' '}
              {keys.map(({ key, numeral }, i) => (
                <span key={key.name}>
                  {i > 0 && (i === keys.length - 1 ? ' and ' : ', ')}
                  <a href={hrefTo({ page: 'circle', root: key.root, mode: 'major' })}>{key.name}</a> (as the {numeral})
                </span>
              ))}
              .
            </p>
          )}
        </section>

        <section>
          <h3>On the guitar</h3>
          <ol className="facts">
            <li>
              Play {symbol} as <b>{voicingText(firstShape)}</b>. Then pick it one string at a time and name each note:{' '}
              {listWords(tones.map((t) => t.name))}.
            </li>
            {parent && (
              <li>
                Switch between {rootName + parent.symbol} and {symbol}. Listen for what changes, and find the finger that
                makes the difference.
              </li>
            )}
            <li>Find a second {symbol} higher up the neck. Which strings have the {rootName}?</li>
          </ol>
        </section>
      </div>
    </article>
  )
}

/** Gaps between neighbouring notes that aren't already explained as a distance from the root. */
function otherGaps(tones: readonly SpelledTone[]): { low: SpelledTone; high: SpelledTone; label: string }[] {
  const seen = new Set(tones.map((t) => t.semitones))
  return tones.slice(1).flatMap((high, i) => {
    const low = tones[i]!
    const gap = high.semitones - low.semitones
    if (seen.has(gap)) return []
    seen.add(gap)
    return [{ low, high, label: plainLabel(gap) }]
  })
}
