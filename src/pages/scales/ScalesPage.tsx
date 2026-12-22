import { useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { BuildingBlocks } from '../../components/BuildingBlocks/BuildingBlocks'
import { Choices } from '../../components/Choices/Choices'
import { FifthsChain } from '../../components/FifthsChain/FifthsChain'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { Segmented } from '../../components/Segmented/Segmented'
import { useExplore } from '../../explore/ExploreContext'
import {
  SCALES, STANDARD_TUNING, diatonicChords, midiAt, pitchClass, pitchClassAt, rootNameFor, scalePositionKeys, scalePositions,
  hertzText, isUnbrokenChain, ratioOf, scaleSteps, toneColorVar, toneHertz, toneName, scaleType, scaleWords, spell, type FretPosition, type ScaleGroup, type ScaleId,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { fillText } from '../shared/fillText'
import { keepInView } from '../shared/keepInView'
import { changeSentence, listWords } from '../shared/sentences'
import { chordInScaleMarks, describeNote, toneMarks } from '../shared/toneMarks'
import { DEGREE_ROLES, SCALE_COPY } from './scaleCopy'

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
  const relativeRootName = relativeType && rootNameFor(relativeRoot!, relativeType.tones, settings.accidental)
  const relativeName = relativeType && `${relativeRootName} ${scaleWords(relativeType)}`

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
          <BuildingBlocks tones={tones} kind="scale" root={root} />
          {settings.sound && (
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={playScale}>
                Play the scale
              </button>
            </p>
          )}
        </section>

        <section>
          <h3>1. What a scale is</h3>
          <p>
            Between {rootName} and the next {rootName} there are 12 notes. A scale is a choice of {tones.length} of them. Why not
            use all 12? Because then every step is 1 fret, nothing stands out, and your ear can't tell where home is.
          </p>
          <p>
            By leaving notes out, some steps get bigger than others. That uneven pattern works like a map: you can hear where you
            are and which way home is. Songs pick one scale and mostly stay in it, so all the notes and chords sound like they
            belong together.
          </p>
        </section>

        <section>
          <h3>2. The step pattern</h3>
          <p>
            From {rootName}, go up <b>{steps.join(' · ')}</b> frets and you're back on {rootName}, 12 frets higher and twice as
            fast ({hertzText(toneHertz(root, 0))} to {hertzText(toneHertz(root, 12))}).
          </p>
          <p>
            The pattern is the scale. Start the same steps on another note and all the distances stay the same, so it sounds the
            same, only higher or lower. That is why there is one {type.name.toLowerCase()} pattern to learn, not twelve.
          </p>
        </section>

        <section className="page-body__wide">
          <NoteRuler tones={tones} />
        </section>

        <section className="page-body__wide">
          <h3>3. Why exactly these notes</h3>
          <p>
            Two notes blend best when their speeds form a simple ratio. After the octave (2 : 1) the simplest is the{' '}
            <a href={hrefTo({ page: 'intervals', interval: '5' })}>5th</a>, 3 : 2. Below, all 12 notes stand in a row of 5ths. Each step to the right
            goes up a 5th, 7 frets. The coloured ones are in {title}.
          </p>
          <FifthsChain tones={tones} />
          <p className="mute">
            {isUnbrokenChain(type.tones)
              ? `They all sit side by side. So each note is a close relative of the ones next to it, and that is why they fit together.`
              : `They don't all sit side by side. The note on its own is the one that gives this scale its special tension.`}{' '}
            Notes to the right of the root sound brighter, notes to the left darker.
          </p>
          {copy.why.map((text) => (
            <p key={text}>{fillText(text, rootName, root)}</p>
          ))}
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

        <section className="page-body__wide">
          <h3>4. What each note does</h3>
          <p>
            Every note has its own relationship with {rootName}, and you can feel it when a {rootName} rings underneath. Some notes
            are places to rest, others want to move. A melody is a walk between the two.
          </p>
          <ul className="roles roles--columns">
            {tones.map((t) => (
              <li key={t.label}>
                <span className="roles__dot" style={{ background: toneColorVar(t.label) }}>
                  {t.name}
                </span>
                <span>
                  <b>
                    {t.label === '1' ? (
                      'Root'
                    ) : (
                      <a href={hrefTo({ page: 'intervals', interval: t.label })}>{toneName(t.label)}</a>
                    )}
                  </b>{' '}
                  <span className="mute">
                    {hertzText(toneHertz(root, t.semitones))}
                    {t.semitones > 0 && t.semitones !== 6 && `, about ${ratioOf(t.semitones).upper}/${ratioOf(t.semitones).lower} of ${rootName}`}
                  </span>
                  <br />
                  {DEGREE_ROLES[t.label]}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          {relative ? (
            <>
              <h3>5. Same notes, different home</h3>
              <p>
                {title} has exactly the same notes as{' '}
                <a href={hrefTo({ scale: relative.scale, root: relativeRoot })}>{relativeName}</a>. What differs is the note
                that feels like home.
              </p>
              <p>
                How can the same notes sound different? Your ear measures everything from the home note. From {rootName} the
                distances are {listWords(tones.slice(1).map((t) => t.label))}. From{' '}
                {relativeRootName} they are {listWords(relativeType!.tones.slice(1).map((t) => t.label))}. Different
                distances, different ratios, different mood. To make {rootName} home, start and end your phrases on it, and play
                over a {rootName} chord or a low {rootName}.
              </p>
            </>
          ) : (
            <h3>5. When to use it</h3>
          )}
          <p>
            {relative && <b>When to use it: </b>}
            {copy.where}
          </p>
        </section>

        <section className="page-body__wide">
          <h3>6. Chords in this scale</h3>
          {chords.length > 0 ? (
            <>
              <p>
                Start on any note of the scale, skip one, take one, skip one, take one. That gives a chord made only of
                scale notes, so all of these sound at home together. Pick one to see it on the neck.
              </p>
              <p>
                Why skip? Neighbours in a scale are mostly 1 or 2 frets apart, and those rub. Every other note is 3 or 4 frets apart, a{' '}
                <a href={hrefTo({ page: 'intervals', interval: 'b3' })}>minor</a> or{' '}
                <a href={hrefTo({ page: 'intervals', interval: '3' })}>major 3rd</a>, and those blend. Because the steps are
                uneven, some chords come out major, some minor and some diminished. You don't choose that, the scale does.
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
