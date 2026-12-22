import { useEffect, useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { Choices } from '../../components/Choices/Choices'
import { CircleOfFifths } from '../../components/CircleOfFifths/CircleOfFifths'
import { Segmented } from '../../components/Segmented/Segmented'
import { useExplore } from '../../explore/ExploreContext'
import {
  CIRCLE, chordFromNumeral, circleIndex, diatonicChords, findVoicings, keyOf, midiAt, newNotes, pitchClassAt, relativeKey, scaleType, scaleWords,
  voicingKeys, voicingPositions, voicingText, type ChordType, type FretPosition, type SpelledTone,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { listWords } from '../shared/sentences'
import { chordInScaleMarks, describeNote, toneMarks } from '../shared/toneMarks'
import { PROGRESSIONS, chordJob } from './progressions'
import './CirclePage.css'

/** Seconds each chord lasts while a progression plays. */
const SPEEDS = [
  { value: 4, label: 'Slow' },
  { value: 2.5, label: 'Medium' },
  { value: 1.5, label: 'Fast' },
]

interface BoardChord {
  symbol: string
  root: number
  type: ChordType
  tones: readonly SpelledTone[]
}

/** Keys on the circle of fifths, the chords that belong to them, and progressions to play. */
export function CirclePage() {
  const { selection } = useExplore()
  return <KeyView key={`${selection.root}-${selection.mode}`} />
}

function KeyView() {
  const { selection, select, hrefTo } = useExplore()
  const { settings } = useSettings()
  const play = useSound()
  const playNotes = usePlayNotes()
  const { root, mode } = selection
  const key = keyOf(root, mode, settings.accidental)
  const relative = relativeKey(root, mode, settings.accidental)
  const chords = diatonicChords(root, scaleType(mode), 3, settings.accidental)
  const progressions = PROGRESSIONS.filter((p) => p.mode === mode)

  const [progressionId, setProgressionId] = useState(progressions[0]!.id)
  /** The chord on the board: one from the key, or a step of the progression. Null shows the whole key. */
  const [current, setCurrent] = useState<{ from: 'key' | 'progression'; index: number } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(SPEEDS[1]!.value)
  const [clicked, setClicked] = useState<FretPosition | null>(null)

  const progression = progressions.find((p) => p.id === progressionId)!
  const steps = progression.numerals.map((n) => chordFromNumeral(n, key))

  const chord: BoardChord | undefined =
    current?.from === 'key' ? toBoardChord(chords[current.index]!) : current ? steps[current.index] : undefined
  const shape = chord && findVoicings(chord.root, chord.type.id, settings.frets)[0]
  const boardOptions = { frets: settings.frets, labels: settings.labels }
  const marks = chord
    ? chordInScaleMarks(key.scale, chord.tones, { ...boardOptions, focus: voicingKeys(shape!) })
    : toneMarks({ ...boardOptions, tones: key.scale })

  function strum(c: BoardChord) {
    playNotes(voicingPositions(findVoicings(c.root, c.type.id, settings.frets)[0]!).map(midiAt))
  }

  function showStep(index: number) {
    setClicked(null)
    setCurrent({ from: 'progression', index })
    strum(steps[index]!)
  }

  function togglePlay() {
    if (!playing) showStep(0)
    setPlaying(!playing)
  }

  const stepIndex = current?.from === 'progression' ? current.index : 0
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => showStep((stepIndex + 1) % steps.length), speed * 1000)
    return () => clearTimeout(timer)
    // A new timer starts for each chord. The other values can't change without one of these changing.
  }, [playing, stepIndex, speed, progressionId, settings.sound])

  // The key one place clockwise, and the one note that changes on the way there.
  const place = circleIndex(root, mode)
  const neighbour = (offset: number) => {
    const major = CIRCLE[(place + offset + 12) % 12]!
    return keyOf(mode === 'major' ? major : major + 9, mode, settings.accidental)
  }
  const next = neighbour(1)
  const previous = neighbour(-1)
  const change = newNotes(key.scale, next.scale)

  const caption = clicked
    ? describeNote(pitchClassAt(clicked), chord?.tones ?? key.scale, chord?.symbol ?? key.name)
    : chord
      ? `${chord.symbol} (${listWords(chord.tones.map((t) => t.name))}). Play it as ${voicingText(shape!)}. The grey dots are the rest of ${key.name}.`
      : `Every note of ${key.name}. Pick a chord above to light it up.`

  return (
    <article>
      <div className="wrap circle-page__top">
        <CircleOfFifths root={root} mode={mode} accidental={settings.accidental} onPick={(r, m) => select({ root: r, mode: m })} />
        <div className="circle-page__key">
          <div className="page-title">
            <h2>{key.name}</h2>
            <p>
              {key.accidentals.length === 0 ? 'No sharps or flats.' : `Has ${listWords(key.accidentals)}.`} Same notes as{' '}
              <a href={hrefTo({ root: relative.root, mode: relative.mode })}>{relative.name}</a>.
            </p>
          </div>

          <div>
            <h3>Chords in this key</h3>
            <div className="card-row" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
              {chords.map((c, i) => (
                <button
                  key={c.degree}
                  type="button"
                  className="card"
                  aria-pressed={current?.from === 'key' && current.index === i}
                  onClick={() => {
                    setPlaying(false)
                    setClicked(null)
                    if (current?.from === 'key' && current.index === i) return setCurrent(null)
                    setCurrent({ from: 'key', index: i })
                    strum(toBoardChord(c))
                  }}
                >
                  <b>{c.symbol}</b>
                  <small>{c.numeral}</small>
                  <small>{chordJob(mode, c.degree, c.numeral)}</small>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3>Progressions</h3>
            <Choices
              label="Progression"
              hideLabel
              options={progressions}
              value={progressionId}
              onPick={(id) => {
                setPlaying(false)
                setCurrent(null)
                setClicked(null)
                setProgressionId(id)
              }}
            />
            <div
              className="card-row circle-page__steps"
              style={{ gridTemplateColumns: `repeat(${steps.length > 4 ? 6 : 4}, minmax(0, 1fr))` }}
            >
              {steps.map((s, i) => {
                const isCurrent = current?.from === 'progression' && current.index === i
                return (
                  <button key={i} type="button" className="card" aria-pressed={isCurrent} onClick={() => showStep(i)}>
                    <b>{s.symbol}</b>
                    <small>{s.numeral}</small>
                  </button>
                )
              })}
            </div>
            <div className="page-controls">
              <button type="button" className="btn" onClick={togglePlay}>
                {playing ? 'Stop' : 'Play along'}
              </button>
              <Segmented label="Speed" value={speed} onChange={setSpeed} options={SPEEDS} />
              {!settings.sound && <span className="mute">Sound is off, so only the neck changes.</span>}
            </div>
          </div>
        </div>
      </div>

      <BoardBand
        marks={marks}
        onPositionClick={(pos) => {
          setClicked(pos)
          play(midiAt(pos))
        }}
        label={`Fretboard showing ${chord?.symbol ?? key.name}`}
        caption={caption}
        onReset={
          chord &&
          (() => {
            setPlaying(false)
            setClicked(null)
            setCurrent(null)
          })
        }
      />

      <div className="wrap page-body">
        <section>
          <h3>Why this progression works</h3>
          <p>
            <b>{progression.name}</b> ({[...new Set(steps.map((s) => s.symbol))].join(', ')}). {progression.why}
          </p>
        </section>

        <section>
          <h3>Home, away and pull</h3>
          <p>
            Chords in a key have jobs. The {chords[0]!.numeral} is <b>home</b>: music rests there. Some chords take you{' '}
            <b>away</b>, and some <b>pull</b> you back.
          </p>
          <p>
            {mode === 'major'
              ? `The strongest pull is ${chords[4]!.symbol}, because it contains ${chords[4]!.tones[1]!.name}, the note one fret below ${key.scale[0]!.name}.`
              : `In a minor key ${chords[4]!.symbol} pulls only a little. Players often change it to ${chordFromNumeral('V', key).symbol}, because its ${chordFromNumeral('V', key).tones[1]!.name} is one fret below ${key.scale[0]!.name}.`}
          </p>
        </section>

        <section>
          <h3>How to read the circle</h3>
          <ul className="facts">
            <li>
              Go <b>clockwise</b> and each key starts a 5th higher, which is 7 frets.
            </li>
            <li>
              The <b>inner ring</b> holds minor keys. Each has the same notes as the major key outside it, but a different home.
            </li>
            <li>
              Keys <b>next to each other</b> are closely related. Keys across from each other share the fewest notes.
            </li>
          </ul>
        </section>

        <section>
          <h3>Your neighbours</h3>
          <p>
            {next.name} is one place clockwise. It differs from {key.name} by a single note:{' '}
            {change.gone[0]!.name} becomes{' '}
            {change.fresh[0]!.name}.
          </p>
          <p>
            That is why songs change so easily between neighbours. The chords {previous.short} and {next.short} are also chords in{' '}
            {key.name}, on the 4th and 5th step.
          </p>
          <p>
            See the notes in order: <a href={hrefTo({ page: 'scales', scale: mode })}>the {key.scale[0]!.name} {scaleWords(scaleType(mode))} scale</a>.
          </p>
        </section>

        <section className="page-body__wide">
          <h3>On the guitar</h3>
          <ol className="facts">
            <li>
              Play {chords[0]!.symbol}, then any other chord from the key, then {chords[0]!.symbol} again. Do that for each one
              and feel how strongly it wants to go home.
            </li>
            <li>
              Pick a progression, press Play along on Slow, and strum each chord once as it lights up. Speed up when the changes
              feel easy.
            </li>
            <li>
              Move the same progression to {next.name} by clicking it on the circle. The numerals stay the same, only the
              chords change.
            </li>
          </ol>
          {chord && (
            <p>
              <a href={hrefTo({ page: 'chords', root: chord.root, chord: chord.type.id })}>
                See how {chord.symbol} is built and more ways to play it
              </a>
            </p>
          )}
        </section>
      </div>
    </article>
  )
}

/** Triads in major and minor keys always have a page of their own, so their type is known. */
function toBoardChord(c: { symbol: string; root: number; type?: ChordType; tones: readonly SpelledTone[] }): BoardChord {
  return { ...c, type: c.type! }
}
