import { useEffect, useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { Choices } from '../../components/Choices/Choices'
import { CircleOfFifths } from '../../components/CircleOfFifths/CircleOfFifths'
import { FifthsChain } from '../../components/FifthsChain/FifthsChain'
import { Segmented } from '../../components/Segmented/Segmented'
import { useExplore } from '../../explore/ExploreContext'
import {
  CIRCLE, chordFromNumeral, chordMove, circleIndex, diatonicChords, findVoicings, fretCount, hertzText, keyOf, midiAt, newNotes, pitchClassAt, relativeKey, scaleType, spell, toneHertz, tones,
  voicingKeys, voicingPositions, voicingText, type ChordType, type FretPosition, type ProgressionChord, type SpelledTone,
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
  const change = newNotes(key.scale, next.scale)

  const home = key.scale[0]!.name
  /** The chord with the strongest pull: the major V, which minor keys borrow from harmonic minor. */
  const pull = chordFromNumeral('V', key)
  const diminished = chords.find((c) => c.type?.id === 'dim')!
  const wedge = chords.filter((c) => c !== diminished).map((c) => c.symbol)
  // Four steps of a 5th from the root, kept within one octave.
  const fifthsWalk = spell(root, tones('1 5 2 6 3'), settings.accidental).map((t) => `${t.name} ${hertzText(toneHertz(root, t.semitones))}`)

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
          <h3>1. What a key is</h3>
          <p>
            A song in {key.name} mostly uses seven notes, {listWords(key.scale.map((t) => t.name))}, and treats {home} as home.
            Home is the note that feels finished: stop there and nobody expects more.
          </p>
          <p>
            So a key is a <a href={hrefTo({ page: 'scales', scale: mode })}>scale</a> plus the chords you can build from it. There
            are 12 notes to choose as home, and each can be major or minor. The circle shows all 24 keys at once.
          </p>
        </section>

        <section>
          <h3>2. Why it goes in 5ths</h3>
          <p>
            A <a href={hrefTo({ page: 'intervals', interval: '5' })}>5th</a> is 7 frets up, about 1.5 times as fast. After the
            octave it's the cleanest blend two notes can have. So the closest relative of any note is the one a 5th away. The
            circle puts those relatives side by side:
          </p>
          <p>
            <b>{fifthsWalk.join(' → ')}</b>
          </p>
          <p>
            Each is 1.5 times the one before. When it gets too high, we halve it, which is the same note an octave lower.
          </p>
        </section>

        <section>
          <h3>3. Why it closes into a circle</h3>
          <p>
            Take 12 steps of a 5th and you have visited all 12 notes and are back where you started. In numbers: 1.5 multiplied by
            itself 12 times is 129.7, and seven octaves are 128. That's almost the same, and frets spread the tiny difference so
            you can't hear it. That is why it's a circle, not an endless line.
          </p>
        </section>

        <section>
          <h3>4. The inner ring</h3>
          <p>
            {key.name} and {relative.name} share all seven notes, so they share a slice of the circle. They are called{' '}
            <b>relative</b> keys. The only difference is which note is home, and because your ear measures every note from home, one
            sounds bright and the other dark.
          </p>
          <p>
            To find the relative minor of a major key, go down 3 frets. To find the relative major of a minor key, go up 3.
          </p>
        </section>

        <section className="page-body__wide">
          <h3>5. Why neighbours differ by one note</h3>
          <p>
            Lay the notes out in a row of 5ths and the seven notes of {key.name} sit side by side. Now take one step clockwise, to{' '}
            {next.name}. The whole group slides one place to the right:
          </p>
          <FifthsChain tones={key.scale} next={next.scale} />
          <p>
            {change.gone[0]!.name} drops off at one end, {change.fresh[0]!.name} joins at the other, and the other six stay. So
            each step clockwise adds one sharp (or takes away one flat), and each step the other way does the opposite. That's why a
            song can slip into a neighbouring key and you barely notice. Jump straight across the circle and only two notes are
            shared, so it sounds like a different world.
          </p>
        </section>

        <section className="page-body__wide">
          <h3>6. The chords are right there on the circle</h3>
          <p>
            Look at the coloured slices. The selected key and its two neighbours, outer and inner ring, give you six chords:{' '}
            {listWords(wedge)}. Those are the major and minor chords of {key.name}. The seventh, {diminished.symbol}, is{' '}
            <a href={hrefTo({ page: 'chords', root: diminished.root, chord: 'dim' })}>diminished</a> and is used less.
          </p>
          <p>
            Why those? They are what you get when you build a chord on each note of the scale without leaving it. Pick a different
            key and you can read off its chords the same way. It works for every key, so there's nothing to memorise.
          </p>
        </section>

        <section>
          <h3>7. What the numerals mean</h3>
          <p>
            <b>{chords.map((c) => c.numeral).join('  ')}</b>
          </p>
          <p>
            They count the steps of the scale: the chord on the 1st note, the 2nd, and so on. Capitals are major chords, small
            letters minor, and ° is diminished.
          </p>
          <p>
            Musicians use them because the feeling of a chord depends on its place in the key, not on its name. {chords[0]!.symbol}{' '}
            is home here, but in another key it can be the chord that pulls away. Numerals let you move a song to any key.
          </p>
        </section>

        <section>
          <h3>8. Why chords pull you home</h3>
          <p>
            The {chords[0]!.numeral} chord, {chords[0]!.symbol}, is <b>home</b>. Chords that share notes with it feel close. Chords
            with notes right next to its notes <b>pull</b>.
          </p>
          <p>
            The strongest is {pull.symbol}{mode === 'minor' && ', with its 3rd raised by one fret from the scale'}. It contains{' '}
            {pull.tones[1]!.name}, one fret below {home}. In hertz, that is {hertzText(toneHertz(root, -1))} against{' '}
            {hertzText(toneHertz(root, 0))}: so close that your ear wants the gap closed. {pull.symbol} and {chords[0]!.symbol} also
            share {pull.tones[0]!.name}, so the change feels connected.
          </p>
          <p>
            Make it {pull.symbol}7 and it pulls harder, because {pull.symbol}7 holds a{' '}
            <a href={hrefTo({ page: 'intervals', root: pull.tones[1]!.pc, interval: 'b5' })}>tritone</a>, the most restless distance
            there is.
            {mode === 'minor' &&
              ` The ${chords[4]!.symbol} that belongs to the scale has ${chords[4]!.tones[1]!.name} instead, two frets below ${home}, so it leads home more gently.`}
          </p>
        </section>

        <section className="page-body__wide">
          <h3>9. The progression you picked: {progression.name}</h3>
          <p>{progression.why}</p>
          <p>Here is what happens to the notes at each change. Notes that stay glue two chords together. Notes that move by one fret give direction.</p>
          <ul className="changes">
            {changesOf(steps).map(({ from, to, text }) => (
              <li key={`${from.symbol}-${to.symbol}`}>
                <b>
                  {from.symbol} → {to.symbol}
                </b>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="page-body__wide">
          <h3>10. What to use it for</h3>
          <ul className="facts">
            <li>
              <b>Find the key of a song.</b> Look for the slice where all its chords sit together. The one that feels finished is
              home.
            </li>
            <li>
              <b>Write a progression.</b> Stay inside the coloured slices and everything fits. Start at home, wander, and use{' '}
              {pull.symbol} to come back.
            </li>
            <li>
              <b>Change key.</b> Move every chord the same number of places around the circle. The numerals stay the same.
            </li>
            <li>
              <b>Add a surprise.</b> Borrow a chord from just outside the slices. The further away, the bigger the surprise.
            </li>
          </ul>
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

/** Every different chord change in a looping progression, put into words. */
function changesOf(steps: readonly ProgressionChord[]) {
  const seen = new Set<string>()
  return steps.flatMap((from, i) => {
    const to = steps[(i + 1) % steps.length]!
    const id = `${from.symbol}-${to.symbol}`
    if (from.symbol === to.symbol || seen.has(id)) return []
    seen.add(id)
    const { kept, moves } = chordMove(from.tones, to.tones)
    const stays = kept.length ? `${listWords(kept.map((t) => t.name))} ${kept.length === 1 ? 'stays' : 'stay'}. ` : 'No note stays. '
    const moved = moves.map((m) => `${m.from.name} goes ${m.frets > 0 ? 'up' : 'down'} ${fretCount(Math.abs(m.frets))} to ${m.to.name}`)
    return [{ from, to, text: stays + (moved.length ? `${listWords(moved)}.` : '') }]
  })
}
