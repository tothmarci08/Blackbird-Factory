import { useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { BuildingBlocks } from '../../components/BuildingBlocks/BuildingBlocks'
import { Choices } from '../../components/Choices/Choices'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { Segmented } from '../../components/Segmented/Segmented'
import { useExplore } from '../../explore/ExploreContext'
import {
  SCALES, STANDARD_TUNING, diatonicChords, midiAt, pitchClass, pitchClassAt, rootNameFor, scalePositionKeys, scalePositions,
  scaleSteps, scaleType, scaleWords, spell, type FretPosition, type ScaleGroup, type ScaleId,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { keepInView } from '../shared/keepInView'
import { changeSentence, listWords } from '../shared/sentences'
import { chordInScaleMarks, describeNote, toneMarks } from '../shared/toneMarks'
import { SCALE_COPY } from './scaleCopy'

const GROUPS: { id: ScaleGroup; label: string }[] = [
  { id: 'start', label: 'Start here' },
  { id: 'mode', label: 'Modes' },
  { id: 'more', label: 'More' },
]

/** The scale with the same notes that people usually learn first, and how far up its root is. */
const RELATIVES: Partial<Record<ScaleId, { scale: ScaleId; up: number }>> = {
  major: { scale: 'minor', up: 9 },
  minorPentatonic: { scale: 'majorPentatonic', up: 3 },
  majorPentatonic: { scale: 'minorPentatonic', up: 9 },
}

/** Any scale or mode: its notes on the neck, its steps, positions and chords. */
export function ScalesPage() {
  const { selection } = useExplore()
  return <ScaleView key={`${selection.root}-${selection.scale}`} />
}

function ScaleView() {
  const { selection, select, hrefTo } = useExplore()
  const { settings } = useSettings()
  const play = useSound()
  const playNotes = usePlayNotes()
  const [positionNumber, setPositionNumber] = useState<number | null>(null)
  const [chordSize, setChordSize] = useState<3 | 4>(3)
  const [chordDegree, setChordDegree] = useState<number | null>(null)
  const [clicked, setClicked] = useState<FretPosition | null>(null)

  const { root } = selection
  const type = scaleType(selection.scale)
  const tones = spell(root, type.tones, settings.accidental)
  const rootName = tones[0]!.name
  const title = `${rootName} ${scaleWords(type)}`
  const copy = SCALE_COPY[type.id]
  const steps = scaleSteps(type.tones)
  const parent = type.parent && scaleType(type.parent)

  const positions = scalePositions(root, type)
  const position = positions.find((p) => p.number === positionNumber && p.highest <= settings.frets)
  const chords = diatonicChords(root, type, chordSize, settings.accidental)
  const chord = chordDegree === null ? undefined : chords[chordDegree]

  const boardOptions = { frets: settings.frets, labels: settings.labels }
  const marks = chord
    ? chordInScaleMarks(tones, chord.tones, boardOptions)
    : toneMarks({ ...boardOptions, tones, focus: position && scalePositionKeys(position) })

  // Modes and natural minor share their notes with a major scale.
  const relative =
    type.modeOffset ? { scale: 'major' as const, up: pitchClass(-type.modeOffset) } : RELATIVES[type.id]
  const relativeRoot = relative && pitchClass(root + relative.up)
  const relativeType = relative && scaleType(relative.scale)
  const relativeName =
    relativeType && `${rootNameFor(relativeRoot!, relativeType.tones, settings.accidental)} ${scaleWords(relativeType)}`

  function onPositionClick(pos: FretPosition) {
    setClicked(pos)
    play(midiAt(pos))
  }

  function pickPosition(n: number | null) {
    setClicked(null)
    setChordDegree(null)
    setPositionNumber(n)
  }

  function pickChord(degree: number) {
    setClicked(null)
    if (degree === chordDegree) return setChordDegree(null)
    setChordDegree(degree)
    const c = chords[degree]!
    playNotes(c.tones.map((t) => 48 + c.root + t.semitones))
  }

  function playScale() {
    const low = STANDARD_TUNING[0]!.open + pitchClass(root - STANDARD_TUNING[0]!.open)
    playNotes([...tones.map((t) => low + t.semitones), low + 12], 0.3)
  }

  const caption = clicked
    ? describeNote(pitchClassAt(clicked), tones, title)
    : chord
      ? `${chord.symbol} inside ${title}, coloured from its own root ${chord.tones[0]!.name}. The grey dots are the rest of the scale.`
      : position
        ? `Position ${position.number}: all six strings between ${position.lowest === 0 ? 'the open strings' : `fret ${position.lowest}`} and fret ${position.highest}. The faint dots are the rest of the scale.`
        : `Every note of ${title}. Go from one red dot to the next and you've played the whole scale.`

  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>{title}</h2>
          <p>{copy.idea}</p>
        </div>
        <RootPicker
          root={root}
          onPick={(pc) => select({ root: pc })}
          nameOf={(pc) => rootNameFor(pc, type.tones, settings.accidental)}
        />
        <div className="page-controls">
          {GROUPS.map((g) => (
            <Choices
              key={g.id}
              label={g.label}
              options={SCALES.filter((s) => s.group === g.id)}
              value={type.id}
              onPick={(scale) => select({ scale })}
            />
          ))}
        </div>
        <div className="choices" role="group" aria-label="Position on the neck">
          <span className="choices__label">Position</span>
          <button type="button" className="choices__btn" aria-pressed={!position && !chord} onClick={() => pickPosition(null)}>
            Whole neck
          </button>
          {positions.map((p) => (
            <button
              key={p.number}
              type="button"
              className="choices__btn"
              aria-pressed={p === position && !chord}
              disabled={p.highest > settings.frets}
              title={p.highest > settings.frets ? 'Needs a 22-fret neck. You can change that in Settings.' : undefined}
              onClick={() => pickPosition(p.number)}
            >
              {p.number}: frets {p.lowest}–{p.highest}
            </button>
          ))}
        </div>
      </div>

      <BoardBand marks={marks} onPositionClick={onPositionClick} label={`Fretboard showing ${title}`} caption={caption} onReset={chord && (() => setChordDegree(null))} />

      <div className="wrap page-body">
        <section className="page-body__wide">
          <h3>What it's made of</h3>
          <BuildingBlocks tones={tones} kind="scale" />
          {settings.sound && (
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={playScale}>
                Play the scale
              </button>
            </p>
          )}
        </section>

        <section className="page-body__wide">
          <h3>The step pattern</h3>
          <p>
            From {rootName}, go up <b>{steps.join(' · ')}</b> frets and you're back on {rootName}, 12 frets higher. This
            pattern is the scale. Start it on another note and you have the same scale in another key.
          </p>
          <NoteRuler tones={tones} />
        </section>

        <section>
          <h3>Why it sounds that way</h3>
          <p>{copy.why}</p>
          {parent && (
            <p>
              <b>
                From{' '}
                <a href={hrefTo({ scale: parent.id })}>
                  {rootName} {scaleWords(parent)}
                </a>
                :
              </b>{' '}
              {changeSentence(parent.tones, tones)}
            </p>
          )}
        </section>

        <section>
          {relative ? (
            <>
              <h3>Same notes, different home</h3>
              <p>
                {title} has exactly the same notes as{' '}
                <a href={hrefTo({ scale: relative.scale, root: relativeRoot })}>{relativeName}</a>. What differs is the note
                that feels like home. Start and end your phrases on {rootName}, and your ear will hear {title}.
              </p>
            </>
          ) : (
            <h3>When to use it</h3>
          )}
          <p>
            {relative && <b>When to use it: </b>}
            {copy.where}
          </p>
        </section>

        <section className="page-body__wide">
          <h3>Chords in this scale</h3>
          {chords.length > 0 ? (
            <>
              <p>
                Start on any note of the scale, skip one, take one, skip one, take one. That gives a chord made only of
                scale notes, so all of these sound at home together. Pick one to see it on the neck.
              </p>
              <p>
                <Segmented
                  label="Notes per chord"
                  value={chordSize}
                  onChange={setChordSize}
                  options={[
                    { value: 3, label: 'Three notes' },
                    { value: 4, label: 'Four notes (sevenths)' },
                  ]}
                />
              </p>
              <div className="card-row" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
                {chords.map((c) => (
                  <button
                    key={c.degree}
                    type="button"
                    className="card"
                    aria-pressed={c.degree === chordDegree}
                    onClick={(e) => {
                      pickChord(c.degree)
                      keepInView(e.currentTarget)
                    }}
                  >
                    <b>{c.symbol}</b>
                    <small>{c.numeral}</small>
                    <small>{c.tones.map((t) => t.name).join(' ')}</small>
                  </button>
                ))}
              </div>
              <p style={{ marginTop: 12 }} className="mute">
                {chord?.type ? (
                  <a href={hrefTo({ page: 'chords', root: chord.root, chord: chord.type.id })}>
                    See how {chord.symbol} is built and played
                  </a>
                ) : (
                  'The numerals count the steps of the scale. Capitals have a major 3rd, small letters a minor 3rd.'
                )}
              </p>
            </>
          ) : (
            <p>
              This scale has too few notes to build chords by skipping. Play it over chords from{' '}
              <a href={hrefTo({ scale: type.id === 'majorPentatonic' ? 'major' : 'minor' })}>
                {rootName} {type.id === 'majorPentatonic' ? 'major' : 'natural minor'}
              </a>
              , which has all of its notes{type.id === 'blues' ? ' except the b5' : ''}.
            </p>
          )}
        </section>

        <section className="page-body__wide">
          <h3>On the guitar</h3>
          <ol className="facts">
            <li>
              Play it on one string, starting on {rootName}: {steps.join(', ')} frets up. Say the notes:{' '}
              {listWords(tones.map((t) => t.name))}.
            </li>
            <li>Pick position 1 above and play it slowly, up and back down. Always finish on a red dot.</li>
            <li>Let a low {rootName} ring, or loop it, and make up short phrases. Notice which notes rest and which want to move.</li>
          </ol>
        </section>
      </div>
    </article>
  )
}
