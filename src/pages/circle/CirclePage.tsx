import { useEffect, useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { BuildingBlocks } from '../../components/BuildingBlocks/BuildingBlocks'
import { ChangeList, changeText } from '../../components/ChangeList/ChangeList'
import { Choices } from '../../components/Choices/Choices'
import { CircleOfFifths } from '../../components/CircleOfFifths/CircleOfFifths'
import { Explained } from '../../components/Explained/Explained'
import { FifthsChain } from '../../components/FifthsChain/FifthsChain'
import { Lessons, type Lesson } from '../../components/Lessons/Lessons'
import { Segmented } from '../../components/Segmented/Segmented'
import { Waves } from '../../components/Waves/Waves'
import { useExplore } from '../../explore/ExploreContext'
import {
  CIRCLE, chordFromNumeral, circleIndex, commonVoicing, diatonicChords, findVoicings, hertzText, keyOf, keysWithChord, midiAt, newNotes,
  pitchClassAt, relativeKey, rootNameFor, scaleType, spell, toneColorVar, toneHertz, tones, voicingKeys, voicingPositions,
  type ChordType, type FretPosition, type Key, type SpelledTone,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { chordHand, holdText } from '../shared/hands'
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
  const usualShape = (c: BoardChord) => {
    const shapes = findVoicings(c.root, c.type.id, settings.frets)
    return shapes[commonVoicing(shapes)]!
  }
  const shape = chord && usualShape(chord)
  const boardOptions = { frets: settings.frets, labels: settings.labels }
  const marks = chord
    ? chordInScaleMarks(key.scale, chord.tones, { ...boardOptions, focus: voicingKeys(shape!) })
    : toneMarks({ ...boardOptions, tones: key.scale })

  function strum(c: BoardChord) {
    playNotes(voicingPositions(usualShape(c)).map(midiAt))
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
  const fifthsWalk = spell(root, tones('1 5 2 6 3'), settings.accidental)

  const caption = clicked
    ? describeNote(pitchClassAt(clicked), chord?.tones ?? key.scale, chord?.symbol ?? key.name)
    : chord
      ? `${chord.symbol} (${listWords(chord.tones.map((t) => t.name))}). How to hold it: ${holdText(shape!)}`
      : `Every note of ${key.name}. Pick a chord above to light it up.`

  // The example song: three chords, and the major keys each of them belongs to.
  const majorKey = mode === 'major' ? key : relative
  const minorKey = mode === 'minor' ? key : relative
  const songChords = ['vi', 'IV', 'V'].map((n) => chordFromNumeral(n, majorKey))
  const homes = songChords.map((c) => keysWithChord(c.root, c.type.id, settings.accidental).map((k) => k.key))
  const around = [-2, -1, 0, 1, 2].map(neighbour)
  const major5 = chordFromNumeral('V7', key)
  const ring = CIRCLE.map((_, i) => rootNameFor(root + i * 7, tones('1 2 3 4 5 6 7'), settings.accidental))
  const loop = steps.map((s) => ({ symbol: s.symbol, tones: s.tones }))
  const targetKeys = [key, neighbour(1), neighbour(-1), neighbour(3)]
  const example = mode === 'major' ? ['I', 'V', 'vi', 'IV'] : ['i', 'VI', 'III', 'VII']
  const borrowed = mode === 'major' ? chordFromNumeral('iv', key) : chordFromNumeral('IV', key)
  const countText = (k: Key) => (k.accidentals.length === 0 ? 'none' : `${k.accidentals.length}: ${k.accidentals.join(', ')}`)

  const lessons: Lesson[] = [
    {
      title: 'What a key is',
      visual: <BuildingBlocks tones={key.scale} kind="scale" root={root} />,
      body: (
        <>
          <p>
            A key is a <a href={hrefTo({ page: 'scales', scale: mode })}>scale</a>, plus the chords you can build from it, plus one
            note that is <b>home</b>. A song in {key.name} mostly uses the seven notes above, and {home} is where it comes to rest.
          </p>
          <h4>How can you hear home?</h4>
          <p>
            Hum along with a song and stop it anywhere. The note you want to end on is home. Everything else feels like being on the
            way. That happens because the other notes are measured against it: some form simple ratios with it and feel close, some rub
            and want to move.
          </p>
          <h4>Why does it matter?</h4>
          <p>
            If you know the key, you know which seven notes fit, which chords probably come next, and which one will sound like the end.
            There are 12 notes that can be home, and each can be major or minor. That makes 24 keys, and the circle shows all of them:
            major outside, minor inside.
          </p>
        </>
      ),
      short: `A key is seven notes, their chords, and a home. In ${key.name}, home is ${home}.`,
    },
    {
      title: 'Why the circle goes in 5ths',
      visual: (
        <Waves
          notes={[
            { name: home, semitones: 0, color: toneColorVar('1') },
            { name: fifthsWalk[1]!.name, semitones: 7, color: toneColorVar('5') },
          ]}
        />
      ),
      body: (
        <>
          <p>
            You could put the 12 keys in the order of the frets: C, C#, D and so on. But neighbours would have little in common. C major
            and C# major share only two notes. The circle uses a better order: <b>most related keys next to each other</b>.
          </p>
          <p>
            The closest relative of any note, apart from its octave, is its{' '}
            <a href={hrefTo({ page: 'intervals', interval: '5' })}>5th</a>. It is 7 frets higher and about 1.5 times as fast. In the
            picture, the two waves meet again after every 2 swings of {home}. No other pair inside the octave meets so often.
          </p>
          <p>So start on {home} and keep going to the closest relative:</p>
          <table className="worked">
            <tbody>
              {fifthsWalk.slice(1).map((t, i) => {
                const before = fifthsWalk[i]!
                const from = toneHertz(root, before.semitones)
                const high = from * 1.5
                const halved = high > toneHertz(root, 12)
                return (
                  <tr key={t.label}>
                    <th scope="row">
                      {before.name} → {t.name}
                    </th>
                    <td>
                      {hertzText(from)} × 1.5 = {hertzText(high)}
                      {halved && `. That's above the octave, so halve it: ${hertzText(high / 2)}. Halving gives the same note, an octave lower.`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p>
            Each of these is one step clockwise on the circle. One step the other way is a 5th down, which is the same note as a 4th up,
            5 frets.
          </p>
        </>
      ),
      short: 'One step clockwise is 7 frets up, the closest relative. So keys that sound alike sit next to each other.',
    },
    {
      title: 'Why it closes into a circle',
      body: (
        <>
          <p>
            Keep going up in 5ths from {home}, and you visit every note once before you come back: <b>{ring.join(' → ')} → {home}</b>.
          </p>
          <p>
            Why does it hit all 12? A 5th is 7 frets and an octave is 12. The two numbers have no common divisor, so you can't land on the
            same note early. With steps of 4 frets you would be back after only three notes, because 3 × 4 = 12.
          </p>
          <h4>Does it really close?</h4>
          <p>
            Almost. With pure 5ths, you multiply by 1.5 twelve times, and that gives 129.7. Seven octaves are 2 multiplied by itself seven
            times: 128. So pure 5ths overshoot by a little more than 1%, about a quarter of a fret.
          </p>
          <p>
            Your guitar hides this. Every fret multiplies the speed by the same 1.0595, and 7 frets give 1.498 instead of 1.5. Each 5th is
            a tiny bit too small, too little to notice, and after 12 of them the circle closes exactly. That is the reason you can play in
            all 12 keys without retuning.
          </p>
        </>
      ),
      short: 'Twelve steps of 7 frets pass through all 12 notes and end where they began.',
    },
    {
      title: 'The inner ring: relative keys',
      visual: (
        <div className="compare">
          <b>{key.short}</b>
          <BuildingBlocks tones={key.scale} kind="scale" root={root} />
          <b>{relative.short}</b>
          <BuildingBlocks tones={relative.scale} kind="scale" root={relative.root} />
        </div>
      ),
      body: (
        <>
          <p>
            {key.name} and {relative.name} have the same seven notes, so they share a slice of the circle. They are called{' '}
            <b>relative</b> keys. What differs is which note is home.
          </p>
          <p>
            That changes everything you hear, because your ear measures from home. Take the note {majorKey.scale[2]!.name}. From{' '}
            {majorKey.scale[0]!.name} it is the major 3rd, the bright one. From {minorKey.scale[0]!.name} it is the 5th, the stable one.
            And above {minorKey.scale[0]!.name}, the 3rd is {minorKey.scale[2]!.name}, a minor one. Same strings, same frets, different
            jobs.
          </p>
          <h4>How to find it</h4>
          <p>
            From a major key, go 3 frets down to its relative minor: {majorKey.scale[0]!.name} to {minorKey.scale[0]!.name}. From a minor
            key, go 3 frets up. This works everywhere on the neck.
          </p>
          <h4>What it's good for</h4>
          <p>
            Songs often move between the two, for example a verse around {minorKey.short} and a chorus around {majorKey.short}. No new notes
            are needed, but the light changes. You can also use the same scale shapes for both. Only the red dots move.
          </p>
        </>
      ),
      short: `${key.name} and ${relative.name}: same notes, 3 frets apart, different home.`,
    },
    {
      title: 'Why neighbours differ by one note',
      visual: <FifthsChain tones={key.scale} next={next.scale} />,
      body: (
        <>
          <p>
            Put all notes in a row of 5ths and the seven notes of {key.name} sit side by side, as the picture shows. Now go one step
            clockwise, to {next.name}. All seven notes move one place to the right. {change.gone[0]!.name} drops off on the left,{' '}
            {change.fresh[0]!.name} joins on the right, and the six in between stay.
          </p>
          <p>
            So each step clockwise changes one note, and raises it by one fret. That means one more sharp, or one less flat. Each step the
            other way lowers one note. Here are the keys around {key.name}:
          </p>
          <table className="worked">
            <thead>
              <tr>
                <th>Key</th>
                <th>Notes</th>
                <th>Sharps or flats</th>
              </tr>
            </thead>
            <tbody>
              {around.map((k) => (
                <tr key={k.name}>
                  <th scope="row">{k.name}</th>
                  <td>{k.scale.map((t) => t.name).join(' ')}</td>
                  <td>{countText(k)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h4>What you hear</h4>
          <p>
            A song can slip into a neighbouring key and you barely notice, because six of seven notes are still there. Two steps away, five
            are shared. Straight across the circle only two are, so it sounds like someone changed the scenery.
          </p>
        </>
      ),
      short: 'One step on the circle, one note different. Distance on the circle is how different two keys sound.',
    },
    {
      title: 'Where the chords of a key come from',
      body: (
        <>
          <p>
            You get the chords by stacking. Start on a note of the scale, skip one, take one, skip one, take one. Every second note is 3 or
            4 frets away, and those distances blend. Do it on all seven notes and you have the chords of {key.name}:
          </p>
          <div className="table-scroll">
            <table className="worked">
              <thead>
                <tr>
                  <th>Chord</th>
                  <th>Notes</th>
                  <th>Gaps in frets</th>
                  <th>So it is</th>
                </tr>
              </thead>
              <tbody>
                {chords.map((c) => {
                  const [, third, fifth] = c.tones
                  return (
                    <tr key={c.degree}>
                      <th scope="row">
                        {c.symbol} ({c.numeral})
                      </th>
                      <td>{c.tones.map((t) => t.name).join(' ')}</td>
                      <td>
                        {third!.semitones} + {fifth!.semitones - third!.semitones}
                      </td>
                      <td>
                        <a href={hrefTo({ page: 'chords', root: c.root, chord: c.type!.id })}>{c.type!.name}</a>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p>
            4 + 3 is major, 3 + 4 is minor, 3 + 3 is diminished. Which one you get depends on where the two small steps of the scale fall.
            You always get three major chords, three minor ones and one diminished.
          </p>
          <h4>Read them off the circle</h4>
          <p>
            Now the nice part. Look at the coloured slices at the top. The selected key and its two neighbours, outer and inner ring, give
            you exactly {listWords(wedge)}. Only {diminished.symbol} is missing, and it's used the least.
          </p>
          <p>
            That is no accident. Neighbours on the circle share the most notes, so their home chords fit into each other's scales. This works
            for every key, so there is nothing to memorise.
          </p>
        </>
      ),
      short: `The chords of ${key.name} are ${listWords(chords.map((c) => c.symbol))}. Six of them form one block on the circle.`,
    },
    {
      title: 'What the numerals mean',
      body: (
        <>
          <p>
            <b>{chords.map((c) => c.numeral).join('  ')}</b> are numbers for the notes the chords start on: the chord on the 1st note of the
            scale, the 2nd, and so on. Capitals are major, small letters minor, and ° is diminished.
          </p>
          <h4>Why not just use the names?</h4>
          <p>
            Because what a chord does depends on its place in the key. {chords[0]!.symbol} is home here, but in {neighbour(-1).name} it sits on
            the 5th step and pushes towards another chord. The name says which strings to press. The numeral says what it means.
          </p>
          <p>With numerals, one recipe works everywhere. This is {example.join(' – ')} in four keys:</p>
          <table className="worked">
            <tbody>
              {targetKeys.map((k) => (
                <tr key={k.name}>
                  <th scope="row">{k.name}</th>
                  <td>{example.map((n) => chordFromNumeral(n, k).symbol).join(' – ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Play two of these rows. They are higher or lower, but it is recognisably the same progression, because all distances between the
            chords are the same.
          </p>
        </>
      ),
      short: 'The name tells you what to play, the numeral tells you what it does.',
    },
    {
      title: 'Why some chords pull you home',
      body: (
        <>
          <p>
            The {chords[0]!.numeral} chord, {chords[0]!.symbol}, is home: {listWords(chords[0]!.tones.map((t) => t.name))}. To understand any
            other chord, ask what its notes have to do to get there. Two things count:
          </p>
          <ul className="facts">
            <li>
              <b>Notes that stay</b> make the chords feel related. With two shared notes, a chord sounds almost like home.
            </li>
            <li>
              <b>Notes that move by one fret</b> pull. They are so close to their goal that your ear wants the gap closed.
            </li>
          </ul>
          <div className="table-scroll">
            <table className="worked">
              <thead>
                <tr>
                  <th>Going home</th>
                  <th>What the notes do</th>
                  <th>Feels like</th>
                </tr>
              </thead>
              <tbody>
                {chords.slice(1).map((c) => (
                  <tr key={c.degree}>
                    <th scope="row">
                      {c.symbol} → {chords[0]!.symbol}
                    </th>
                    <td>{changeText(c, chords[0]!)}</td>
                    <td>{chordJob(mode, c.degree, c.numeral)}</td>
                  </tr>
                ))}
                {mode === 'minor' && (
                  <tr>
                    <th scope="row">
                      {pull.symbol} → {chords[0]!.symbol}
                    </th>
                    <td>{changeText(pull, chords[0]!)}</td>
                    <td>pulls home</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {mode === 'minor' && (
            <p>
              The last row is a guest. The {chords[4]!.symbol} of the scale has {chords[4]!.tones[1]!.name}, two frets below {home}, so it only
              strolls home. Raise that note by one fret and you get {pull.symbol} with {pull.tones[1]!.name}. This is so useful that it has its
              own scale, <a href={hrefTo({ page: 'scales', scale: 'harmonicMinor' })}>harmonic minor</a>.
            </p>
          )}
          <h4>The strongest pull: {pull.symbol}</h4>
          <p>
            {pull.symbol} contains {pull.tones[1]!.name}, one fret below {home}. In hertz, that is {hertzText(toneHertz(root, -1))} against{' '}
            {hertzText(toneHertz(root, 0))}. It also contains {pull.tones[0]!.name}, which {chords[0]!.symbol} has too. So one note holds the
            two chords together while another pushes. That mix of close and unfinished is what makes the change so convincing.
          </p>
          <p>
            Add a 7th and it pulls even harder. {major5.symbol} holds both {major5.tones[1]!.name} and {major5.tones[3]!.name}, 6 frets apart. That is a{' '}
            <a href={hrefTo({ page: 'intervals', root: major5.tones[1]!.pc, interval: 'b5' })}>tritone</a>, the most restless distance there is.
            On the way home, {major5.tones[1]!.name} goes up one fret and {major5.tones[3]!.name} goes down to {chords[0]!.tones[1]!.name}. The
            tension opens into a calm 3rd.
          </p>
          <p className="mute">
            Part of this is habit too. You have heard this change thousands of times, so your ear already knows how it ends.
          </p>
        </>
      ),
      short: `Shared notes connect chords, one-fret moves push them. ${pull.symbol} has both, so it leads home to ${chords[0]!.symbol} best.`,
    },
    {
      title: `The progression you picked: ${progression.name}`,
      body: (
        <>
          <p>
            <b>{progression.numerals.join(' – ')}</b>, in {key.name}: {steps.map((s) => s.symbol).join(' – ')}.
          </p>
          <h4>Why it's called that</h4>
          <p>{progression.called}</p>
          <h4>Why it works</h4>
          <p>{progression.why}</p>
          <h4>Note by note</h4>
          <p>Here is what happens at each change, including the way back to the start:</p>
          <ChangeList chords={loop} loops />
          <h4>What to listen for</h4>
          <p>{progression.listen}</p>
          <p className="mute">Pick another progression at the top and this block changes with it.</p>
        </>
      ),
      short: 'A progression is a small trip: leave home, build some tension, come back or be surprised.',
    },
    {
      title: 'Find the key of a song',
      body: (
        <>
          <p>
            Say a song uses the chords {listWords(songChords.map((c) => c.symbol))}. Which key is it in? Every major or minor chord belongs to
            three major keys, so one chord isn't enough. Write them down and look for the one that appears every time:
          </p>
          <table className="worked">
            <tbody>
              {songChords.map((c, i) => (
                <tr key={c.symbol}>
                  <th scope="row">{c.symbol}</th>
                  <td>
                    {homes[i]!.map((k, n) => (
                      <span key={k.name}>
                        {n > 0 && ', '}
                        {k.root === majorKey.root ? <b>{k.name}</b> : k.name}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Only {majorKey.name} has all three. The two major chords, {songChords[1]!.symbol} and {songChords[2]!.symbol}, already give it away:
            two major chords 2 frets apart are the IV and V of just one major key.
          </p>
          <p>
            One question is left, because {minorKey.name} has the same chords. Which one is home? Listen to where the song rests, often the
            first or the last chord. If it's {majorKey.short}, the key is {majorKey.name}. If it's {minorKey.short}, it's {minorKey.name}.
          </p>
          <p>
            On the circle it's faster: find the block of six slices that contains all the chords. The key is in the middle. If one chord
            doesn't fit, don't worry. Songs borrow chords all the time.
          </p>
        </>
      ),
      short: 'Find the key that contains all the chords, then listen for which one feels like home.',
    },
    {
      title: 'Write with it, change key, add a surprise',
      body: (
        <>
          <h4>Write a progression</h4>
          <p>
            Stay inside the coloured slices and everything fits. Begin with {chords[0]!.symbol}. Add one or two chords that move away from it, such as{' '}
            {chords[3]!.symbol} or {chords[5]!.symbol}. Then use {pull.symbol} to come back. Try the same chords in another order: each order
            tells another story.
          </p>
          <h4>Move a song to another key</h4>
          <p>
            Move every chord by the same number of places around the circle. From {key.name} one place clockwise, {steps[0]!.symbol} becomes{' '}
            {chordFromNumeral(progression.numerals[0]!, next).symbol} and {chords[3]!.symbol} becomes {chordFromNumeral(chords[3]!.numeral, next).symbol}. This helps
            when a song is too high to sing, or when another key gives you easier shapes.
          </p>
          <h4>Borrow a chord</h4>
          <p>
            One chord from outside wakes the listener up. It's called a borrowed chord, because the song takes it from another key and
            goes straight back to its own. Try {borrowed.symbol} instead of {chords[3]!.symbol}. Only one note differs, and it
            isn't in {key.name}.{' '}
            {mode === 'major'
              ? `It comes from ${home} minor and lets a shadow fall on the progression. Then it slides down one fret into ${chords[0]!.tones[2]!.name}, a note of ${chords[0]!.symbol}.`
              : `It comes from ${home} Dorian and lets some light into the minor key.`}{' '}
            The further away on the circle a borrowed chord is, the bigger the surprise.
          </p>
        </>
      ),
      short: 'Inside the slices everything fits. A step outside is a surprise, so use it on purpose.',
    },
    {
      title: 'On the guitar',
      wide: true,
      body: (
        <>
          <ol className="facts">
            <li>
              Play {chords[0]!.symbol}, then another chord of the key, then {chords[0]!.symbol} again. Do this with all of them, and compare what
              you hear with the table in block 8.
            </li>
            <li>
              Play {pull.symbol} and stop. Wait. Then play {chords[0]!.symbol}. Do the same with {major5.symbol} and see if the wait gets harder.
            </li>
            <li>
              Pick a progression, press Play along on Slow, and strum each chord once as it lights up. Speed up when the changes feel easy.
            </li>
            <li>
              Move the same progression to {next.name}. Try to work out the chords yourself first, then click the key on the circle to check.
            </li>
            <li>Take a song you can play, write down its chords, and find its key with the method in block 10.</li>
          </ol>
          {chord && (
            <p>
              <a href={hrefTo({ page: 'chords', root: chord.root, chord: chord.type.id })}>
                See how {chord.symbol} is built and more ways to play it
              </a>
            </p>
          )}
        </>
      ),
    },
  ]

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
            <h3>
              <Explained>Chords in this key</Explained>
            </h3>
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
            <h3>
              <Explained>Progressions</Explained>
            </h3>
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
        hand={shape && chordHand(shape)}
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

      <Lessons items={lessons} />
    </article>
  )
}

/** Triads in major and minor keys always have a page of their own, so their type is known. */
function toBoardChord(c: { symbol: string; root: number; type?: ChordType; tones: readonly SpelledTone[] }): BoardChord {
  return { ...c, type: c.type! }
}
