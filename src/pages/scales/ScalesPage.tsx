import { useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { BuildingBlocks } from '../../components/BuildingBlocks/BuildingBlocks'
import { Choices } from '../../components/Choices/Choices'
import { Explained } from '../../components/Explained/Explained'
import { FifthsChain } from '../../components/FifthsChain/FifthsChain'
import { Lessons, type Lesson } from '../../components/Lessons/Lessons'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { ScaleFormula } from '../../components/ScaleFormula/ScaleFormula'
import { Segmented } from '../../components/Segmented/Segmented'
import { useExplore } from '../../explore/ExploreContext'
import { term } from '../../glossary/terms'
import {
  SCALES, STANDARD_TUNING, diatonicChords, fifthsFromRoot, fretCount, hertzText, isUnbrokenChain, leanings, midiAt,
  oneStringStart, phraseNotes, phrasePositions, pitchClass, pitchClassAt, ratioOf, rootNameFor, scalePositionKeys,
  scalePositions, scaleSteps, scaleType, scaleWords, spell, spellTones, toneColorVar, toneHertz, toneName,
  tones as toneList, walkInFifths, type FifthsWalk, type FretPosition, type ScaleGroup, type ScaleId, type SpelledTone,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { fillText } from '../shared/fillText'
import { scaleHand } from '../shared/hands'
import { keepInView } from '../shared/keepInView'
import { changeSentence, listWords } from '../shared/sentences'
import { chordInScaleMarks, describeNote, toneMarks } from '../shared/toneMarks'
import { DEGREE_ROLES, SCALE_COPY, SCALE_NAMES, SCALE_PHRASES } from './scaleCopy'

const GROUPS: { id: ScaleGroup; label: string; about?: string }[] = [
  { id: 'start', label: 'Start here' },
  { id: 'mode', label: 'Modes', about: 'mode' },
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
  /** The position on the neck, "first" for the lowest number that fits, or null for the whole neck. */
  const [positionNumber, setPositionNumber] = useState<number | 'first' | null>('first')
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

  const positions = scalePositions(root, type).filter((p) => p.highest <= settings.frets)
  const position = positionNumber === 'first' ? positions[0] : positions.find((p) => p.number === positionNumber)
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
        ? `Position ${position.number}: one place for your hand, from low E to high e. The small numbers are fingers: 1 index, 2 middle, 3 ring, 4 little.${position.lowest === 0 ? ' A ring without a number is an open string.' : ''}${tones.length > 6 ? ' Let your hand slide along as you go up.' : ''}`
        : `Every note of ${title}. Go from one red dot to the next and you've played the whole scale.`

  const fill = (text: string) => fillText(text, rootName, root)
  const phrase = SCALE_PHRASES[type.id]
  const melody = phraseNotes(phrase.notes)
  const melodyPlaces = phrasePositions(root, melody.map((n) => n.semitones))
  const start = oneStringStart(root)
  const startString = start.string === 0 ? 'low E' : 'A'
  const triads = diatonicChords(root, type, 3, settings.accidental)
  const resting = tones.filter((t) => leanings(t, tones).length === 0)
  const byFifths = [...tones].sort((a, b) => fifthsFromRoot(a.label) - fifthsFromRoot(b.label))
  const changed = tones.filter((t) => /[b#]/.test(t.label))
  const smallSteps = steps.filter((n) => n === 1).length

  const lessons: Lesson[] = [
    {
      title: 'What a scale is',
      visual: (
        <>
          <BuildingBlocks tones={tones} kind="scale" root={root} />
          {settings.sound && (
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={playScale}>
                Play the scale
              </button>
            </p>
          )}
        </>
      ),
      body: (
        <>
          <p>
            Between {rootName} and the next {rootName} there are 12 notes, one per fret. A scale is a choice of some of them. This
            one takes {tones.length}: {listWords(tones.map((t) => t.name))}. After the last note it starts again, an octave higher.
          </p>
          <h4>Why it's called {scaleWords(type)}</h4>
          <p>{fill(SCALE_NAMES[type.id])}</p>
          {type.group === 'mode' && (
            <p>
              <b>Why “mode”?</b> {term('mode').name}
            </p>
          )}
          <h4>Why not use all 12?</h4>
          <p>
            Play every fret from 0 to 12 on one string. It sounds like a siren. Every step is the same size, so no note stands out,
            and your ear can't tell where it is. Now leave some notes out. The steps become uneven, and that uneven pattern works
            like a map. You can hear where you are, and which way home is.
          </p>
          <h4>What “home” means</h4>
          <p>
            One note of the scale is the <b>root</b>, here {rootName}. Your ear keeps it in memory and measures all others from it.
            When a melody stops on {rootName}, it sounds finished. When it stops elsewhere, you expect more. That feeling comes from
            two things: simple ratios to {rootName}, and how often the music returns to it.
          </p>
          <h4>What it's good for</h4>
          <p>
            A song usually picks one scale and mostly stays in it. The melody, the riff and the chords are then all made of the same
            few notes, and that is why they fit together. So if you know the scale, you know which frets will sound like they belong.
          </p>
        </>
      ),
      short: `A scale is a selection from the 12 notes with one of them as home. ${title} uses ${tones.length} notes.`,
    },
    {
      title: 'The step pattern',
      visual: <NoteRuler tones={tones} hertzOf={(s) => toneHertz(root, s)} />,
      body: (
        <>
          <p>
            Count the frets between the coloured notes: <b>{steps.join(' · ')}</b>. This row of numbers is the scale. Everything
            else follows from it. Here it is on the {startString} string of your guitar:
          </p>
          <table className="worked">
            <thead>
              <tr>
                <th>Note</th>
                <th>Fret</th>
                <th>How you get there</th>
              </tr>
            </thead>
            <tbody>
              {[...tones, { ...tones[0]!, semitones: 12 }].map((t, i) => (
                <tr key={t.semitones}>
                  <th scope="row">{t.name}</th>
                  <td>{start.fret + t.semitones === 0 ? 'open' : start.fret + t.semitones}</td>
                  <td>
                    {i === 0
                      ? 'Start here, this is home.'
                      : `Up ${fretCount(steps[i - 1]!)}${t.semitones === 12 ? `. Home again, twice as fast: ${hertzText(toneHertz(root, 0))} became ${hertzText(toneHertz(root, 12))}.` : ''}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            The steps always add up to 12, because 12 frets make an octave.{' '}
            {smallSteps > 0
              ? `${smallSteps === 1 ? 'One of the steps is' : `${smallSteps} of the steps are`} only 1 fret. Those are the spots where one note leans hard on the next, so they give the scale much of its character.`
              : 'None of the steps is only 1 fret, so no note rubs against its neighbour. That is why this scale is so forgiving.'}
          </p>
          <h4>Why one pattern is enough</h4>
          <p>
            Each fret multiplies the speed of the string by the same amount, about 1.06. So the same steps from another fret give the
            same ratios, and your ear hears the same scale, only higher or lower. You learn one {scaleWords(type)} pattern, not
            twelve.
          </p>
        </>
      ),
      short: `Up ${steps.join(', ')} frets. Start this pattern on any note and you get its ${scaleWords(type)} scale.`,
    },
    {
      title: 'How to read the numbers',
      visual: <ScaleFormula picked={tones} />,
      body:
        type.id === 'major' ? (
          <>
            <p>
              Give the notes numbers from 1 to 7: {listWords(tones.map((t) => `${t.name} is ${t.label}`))}. These numbers are
              the language for everything else in this app. A “3rd” is the 3rd note of this scale, a “5th” is the 5th.
            </p>
            <p>
              Other scales and chords are described as changes to it. A <b>b</b> (say “flat”) means one fret lower, a <b>#</b> (say “sharp”) one fret higher. So
              “b3” means: take the 3, {tones[2]!.name}, and go one fret down to {fill('{b3}')}. That's the note that makes{' '}
              <a href={hrefTo({ scale: 'minor' })}>{rootName} minor</a>.
            </p>
            <p>
              Why numbers and not names? Because a number says what a note does. The 5 is stable in every key, no matter if it is
              called {tones[4]!.name} or something else. Learn it once and you know it twelve times.
            </p>
          </>
        ) : (
          <>
            <p>
              The numbers come from the <a href={hrefTo({ scale: 'major' })}>{rootName} major scale</a>, the top row above. It works
              as a ruler. A number alone means the note is the same as in major. A <b>b</b> (say “flat”) means one fret lower, a <b>#</b> (say “sharp”) one
              fret higher.
            </p>
            <p>
              So {title} is <b>{tones.map((t) => t.label).join(' ')}</b>.{' '}
              {changed.length > 0
                ? `Compared with major, ${listWords(changed.map((t) => `${t.name} is the ${t.label}`))}. The other notes are the same.`
                : 'No note is changed, some are only left out.'}
            </p>
            <p>
              The number tells you what a note does, the name only where it is. The b7 is always two frets below home, in every key.
              If you think in numbers, you can move everything you know to a new root.
            </p>
          </>
        ),
      short: `${title}: ${tones.map((t) => t.label).join(' ')}, counted from the major scale.`,
    },
    {
      title: 'Why exactly these notes',
      visual: <FifthsChain tones={tones} />,
      body: (
        <>
          <p>
            Nobody drew these notes out of a hat. Two notes blend when their speeds form a simple ratio, because then their waves
            meet often. After the octave (2 : 1), the simplest is the{' '}
            <a href={hrefTo({ page: 'intervals', interval: '5' })}>5th</a> (3 : 2, or 1.5 times as fast). So take {rootName}, look
            for its closest relatives, then for theirs. That gives you the row above: each step to the right is a 5th up.
          </p>
          <p>Here is every note of the scale reached that way, using nothing but 1.5 for a 5th and 2 for an octave:</p>
          <table className="worked">
            <thead>
              <tr>
                <th>Note</th>
                <th>From {rootName} at {hertzText(toneHertz(root, 0))}</th>
                <th>Gives</th>
                <th>The fret gives</th>
              </tr>
            </thead>
            <tbody>
              {byFifths.map((t) => {
                const walk = walkInFifths(root, t.label)
                return (
                  <tr key={t.label}>
                    <th scope="row">{t.name}</th>
                    <td>{walkText(walk)}</td>
                    <td>{walk.hertz.toFixed(1)} Hz</td>
                    <td>{toneHertz(root, t.semitones).toFixed(1)} Hz</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p>
            The last two columns are less than 1% apart. Frets are spaced evenly so that every key works, and that costs a tiny bit of
            purity.
          </p>
          <p>
            {isUnbrokenChain(type.tones)
              ? 'All notes of the scale sit side by side in the row, with no gap. So each one is a close relative of the ones next to it, and that is why they fit together.'
              : 'The notes don’t all sit side by side. There is a gap in the row, and the notes on either side of it are distant relatives. That is where this scale gets its special tension.'}{' '}
            Notes to the right of {rootName} tend to sound brighter, notes to the left darker.
          </p>
          <h4>What that means for {title}</h4>
          {copy.why.map((text) => (
            <p key={text}>{fill(text)}</p>
          ))}
          {parent && (
            <>
              <h4>
                Compared with{' '}
                <a href={hrefTo({ scale: parent.id })}>
                  {rootName} {scaleWords(parent)}
                </a>
              </h4>
              <p>{changeSentence(parent.tones, tones)} Play both and listen only for that difference.</p>
            </>
          )}
        </>
      ),
      short: `The notes are relatives of ${rootName}, found by going up and down in 5ths. How far left or right they reach decides how dark or bright the scale is.`,
    },
    {
      title: 'What each note does: resting and moving',
      wide: true,
      body: (
        <>
          <p>
            Let a low {rootName} ring and play the scale slowly over it. Some notes are happy to stay, others want to go somewhere.
            The ones that rest are {listWords(resting.map((t) => t.name))}, because together they are the home chord.{type.id === 'locrian' && ' In Locrian even that chord is restless, because its 5th is lowered, so “rest” is relative here.'} All others lean
            towards the nearest of those. The shorter the way, the stronger the pull: 1 fret pulls hard, 2 frets pull gently.
          </p>
          <ul className="roles roles--columns">
            {tones.map((t) => {
              const ways = leanings(t, tones)
              return (
                <li key={t.label}>
                  <span className="roles__dot" style={{ background: toneColorVar(t.label) }}>
                    {t.name}
                  </span>
                  <span>
                    <b>
                      {t.label === '1' ? 'Root' : <a href={hrefTo({ page: 'intervals', interval: t.label })}>{toneName(t.label)}</a>}
                      {ways.length === 0 ? ', rests' : ', moves'}
                    </b>{' '}
                    <span className="mute">
                      {hertzText(toneHertz(root, t.semitones))}
                      {t.semitones > 0 && t.semitones !== 6 && `, about ${ratioOf(t.semitones).upper}/${ratioOf(t.semitones).lower} of ${rootName}`}
                    </span>
                    <br />
                    {DEGREE_ROLES[t.label]}
                    {ways.length > 0 && (
                      <>
                        {' '}
                        Nearest rest: {ways.map((w) => `${spellTones(rootName, [w.to])[0]!.name}, ${fretCount(Math.abs(w.frets))} ${w.frets > 0 ? 'up' : 'down'}`).join(', or ')}.
                      </>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
          <h4>How to use this in a melody</h4>
          <p>
            A melody is a walk between resting and moving notes. Only resting notes sound calm but boring. Only moving notes sound
            lost. A good rule to begin with: put resting notes on the strong beats and at the end of a phrase, and use the others to
            get from one to the next. When the chord underneath changes, its notes become the new places to rest.
          </p>
        </>
      ),
      short: `Rest on ${listWords(resting.map((t) => t.name))}. Use the other notes to travel between them.`,
    },
    ...(relative
      ? [
          {
            title: 'Same notes, different home',
            visual: (
              <div className="compare">
                <b>From {rootName}</b>
                <BuildingBlocks tones={tones} kind="scale" root={root} />
                <b>From {relativeRootName}</b>
                <BuildingBlocks tones={spell(relativeRoot!, relativeType!.tones, settings.accidental)} kind="scale" root={relativeRoot!} />
              </div>
            ),
            body: (
              <>
                <p>
                  {title} has exactly the same notes as{' '}
                  <a href={hrefTo({ scale: relative.scale, root: relativeRoot })}>{relativeName}</a>. On the neck, the dots are in the
                  same places. So how can they be two scales?
                </p>
                <p>
                  Because your ear measures from home. From {rootName} the distances are{' '}
                  {listWords(tones.slice(1).map((t) => t.label))}. From {relativeRootName} they are{' '}
                  {listWords(relativeType!.tones.slice(1).map((t) => t.label))}. Different distances mean different ratios, and
                  different ratios sound different. Look at the colours above: the same note gets another colour, because it has
                  another job.
                </p>
                <h4>How do you make {rootName} the home?</h4>
                <p>
                  The notes alone don't decide it, you do. Start and end phrases on {rootName}. Hold it longer than the others. And most
                  of all, play a low {rootName} or the {rootName} chord underneath. The bass is the strongest hint your ear gets.
                </p>
                <p>
                  Try it: play the notes over a ringing {rootName}, then the same notes over a ringing {relativeRootName}. Nothing in your
                  fingers changes, but the mood does.
                </p>
              </>
            ),
            short: `${title} and ${relativeName} share all their notes. The home note makes the difference.`,
          },
        ]
      : []),
    {
      title: 'The chords hidden in this scale',
      wide: true,
      body:
        chords.length > 0 ? (
          <>
            <p>
              You don't need new notes to get chords. Start on any note of the scale, skip one, take one, skip one, take one. Neighbours
              in the scale are mostly 1 or 2 frets apart and rub. Every second note is mostly 3 or 4 frets apart, a{' '}
              <a href={hrefTo({ page: 'intervals', interval: 'b3' })}>minor</a> or{' '}
              <a href={hrefTo({ page: 'intervals', interval: '3' })}>major 3rd</a>, and those blend.
            </p>
            <p>Here it is worked out for all seven notes:</p>
            <div className="table-scroll">
              <table className="worked">
                <thead>
                  <tr>
                    <th>Start on</th>
                    <th>Take and skip</th>
                    <th>Gaps in frets</th>
                    <th>That makes</th>
                  </tr>
                </thead>
                <tbody>
                  {triads.map((c) => {
                    const [a, b, d] = c.tones as [SpelledTone, SpelledTone, SpelledTone]
                    const skipped = [1, 3].map((n) => tones[(c.degree + n) % 7]!.name)
                    const gaps = [b.semitones, d.semitones - b.semitones]
                    return (
                      <tr key={c.degree}>
                        <th scope="row">{a.name}</th>
                        <td>
                          <b>{a.name}</b>, skip {skipped[0]}, <b>{b.name}</b>, skip {skipped[1]}, <b>{d.name}</b>
                        </td>
                        <td>{gaps.join(' + ')}</td>
                        <td>
                          {STACKS[gaps.join()]}: <b>{c.symbol}</b>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p>
              You do the same thing seven times and get different kinds of chords. That's because the steps of the scale are uneven, so
              skipping one note covers sometimes 3 frets and sometimes 4. Nobody decided that the chord on {triads[1]!.tones[0]!.name} is{' '}
              {STACKS[[triads[1]!.tones[1]!.semitones, triads[1]!.tones[2]!.semitones - triads[1]!.tones[1]!.semitones].join()]}. The scale
              did.
            </p>
            <h4>See them on the neck</h4>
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
            <p style={{ marginTop: 12 }}>
              The Roman numerals count the notes of the scale. Capitals mean a major 3rd, small letters a minor 3rd, ° diminished and +
              augmented. For four notes, skip one more and take one more.{' '}
              {chord?.type && (
                <a href={hrefTo({ page: 'chords', root: chord.root, chord: chord.type.id })}>
                  See how {chord.symbol} is built and played
                </a>
              )}
            </p>
          </>
        ) : (
          <>
            <p>
              This scale has too few notes to build a chord on each by skipping: the distances get too big. It does contain its home
              chord, {listWords(resting.map((t) => t.name))}, and that is what you hear when you rest on those notes.
            </p>
            <p>
              For more chords, borrow them from{' '}
              <a href={hrefTo({ scale: type.id === 'majorPentatonic' ? 'major' : 'minor' })}>
                {rootName} {type.id === 'majorPentatonic' ? 'major' : 'natural minor'}
              </a>
              , which has all of these notes{type.id === 'blues' ? ' except the b5' : ''}. The chords play all seven notes, the melody
              uses the easy ones. That is how many songs and solos work.
            </p>
          </>
        ),
      short:
        chords.length > 0
          ? `Take every second note and you get ${listWords(triads.map((c) => c.symbol))}. They fit together because they share one scale.`
          : 'Few notes, few chords. Use this scale for melodies over the chords of its bigger relative.',
    },
    {
      title: 'Making music with it',
      visual: (
        <div className="card-row" style={{ gridTemplateColumns: `repeat(${melody.length}, minmax(0, 1fr))`, maxWidth: 860 }}>
          {melody.map((n, i) => {
            const place = melodyPlaces[i]!
            return (
              <div key={i} className="card">
                <b style={{ color: toneColorVar(n.label) }}>{spellTones(rootName, toneList(n.label))[0]!.name}</b>
                <small>{n.label}</small>
                <small>
                  {STANDARD_TUNING[place.string]!.name} string, {place.fret}
                </small>
              </div>
            )
          })}
        </div>
      ),
      body: (
        <>
          <p>
            Above is a short phrase to play, left to right. The last line of each card is the string and the fret. {fill(phrase.text)}
          </p>
          {settings.sound && (
            <p>
              <button type="button" className="btn" onClick={() => playNotes(melodyPlaces.map(midiAt), 0.4)}>
                Play the phrase
              </button>
            </p>
          )}
          <h4>Where you'll use it</h4>
          <p>{copy.where}</p>
          <h4>From scale to melody</h4>
          <p>
            Playing a scale up and down is not music yet. Three things turn it into a melody. <b>Rhythm:</b> play three notes, but give
            them different lengths. <b>Repeating:</b> play a short idea, then again with a new ending. <b>Leaving space:</b> stop, and
            let the last note ring. Try all three with the phrase above before you add more notes.
          </p>
        </>
      ),
      short: 'The scale tells you which notes fit. Rhythm, repeating and space make the melody.',
    },
    {
      title: 'Finding it all over the neck',
      body: (
        <>
          <p>
            The full neck can look like a cloud of dots. There is order in it: the dots are always the same {tones.length} notes. Follow
            one string and you see the step pattern {steps.join(' · ')} again and again.
          </p>
          <p>
            The <b>positions</b> above the neck cut the neck into pieces that one hand can reach. Position 1 begins with the root on
            the low E string, position 2 with the next note, and so on. Each uses{' '}
            {tones.length < 7 ? 'two notes per string' : 'three notes per string'}
            {type.id === 'blues' && ', plus the b5'}. The top of one is the bottom of the next, so together they cover everything.
          </p>
          <p>
            The small numbers on the neck are fingers. Within a position each finger looks after its own fret, so you don't have to
            think about where to go next.{' '}
            {tones.length > 6 && 'With three notes on a string the stretch is up to five frets wide, so the hand slides along a little as you go up. '}
            They are a suggestion, so change them if your hand disagrees.
            {settings.frets < 22 && ' Positions that reach above fret 15 are only listed if you choose a 22-fret neck in Settings.'}
          </p>
          <p>
            Why does the pattern bend between the G and B string? All other neighbouring strings are 5 frets apart in pitch, those two only
            4. So everything on the B and high E strings moves up by one fret.
          </p>
          <p>
            You don't need all positions now. Learn position 1 and always know where the red dots are. A position without its root is only a
            finger exercise.
          </p>
        </>
      ),
      short: 'Positions are windows on the same notes. Learn one well and find its roots first.',
    },
    {
      title: 'On the guitar',
      wide: true,
      body: (
        <ol className="facts">
          <li>
            Play it on the {startString} string alone, using the table in block 2. Say the notes: {listWords(tones.map((t) => t.name))}. One
            string shows you the steps better than any pattern.
          </li>
          <li>
            Let a low {rootName} ring and play one note at a time over it. For each, decide: does it rest or move? Then compare with block 5.
          </li>
          <li>Pick position 1 at the top and play it slowly, up and back down. Always finish on a red dot.</li>
          <li>
            Play the phrase {melody.map((n) => spellTones(rootName, toneList(n.label))[0]!.name).join(' ')}. Then change its rhythm, and then
            its ending.
          </li>
          <li>Use only {listWords(tones.slice(0, 3).map((t) => t.name))} for two minutes and try to make it sound like a song.</li>
        </ol>
      ),
    },
  ]

  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>{title}</h2>
          <p>
            <Explained>{copy.idea}</Explained>
          </p>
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
              about={g.about}
              options={SCALES.filter((s) => s.group === g.id)}
              value={type.id}
              onPick={(scale) => select({ scale })}
            />
          ))}
        </div>
      </div>

      <BoardBand
        marks={marks}
        hand={!chord && position ? scaleHand(position) : undefined}
        controls={
          <Choices
            label="Position"
            about="position"
            options={[
              ...positions.map((p) => ({ id: String(p.number), name: `${p.number} · frets ${p.lowest}–${p.highest}` })),
              { id: 'all', name: 'Whole neck' },
            ]}
            value={chord ? null : position ? String(position.number) : 'all'}
            onPick={(id) => pickPosition(id === 'all' ? null : Number(id))}
          />
        }
        onPositionClick={onPositionClick}
        label={`Fretboard showing ${title}`}
        caption={caption}
        onReset={chord && (() => setChordDegree(null))}
      />

      <Lessons items={lessons} />
    </article>
  )
}

/** "× 1.5 two times, then halved once" */
function walkText({ steps, octaves }: FifthsWalk): string {
  if (steps === 0) return 'the start'
  const times = (n: number) => ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times'][n]
  const move = `${steps > 0 ? '× 1.5' : '÷ 1.5'} ${times(Math.abs(steps))}`
  return octaves === 0 ? move : `${move}, then ${octaves < 0 ? 'halved' : 'doubled'} ${times(Math.abs(octaves))}`
}

/** What two stacked gaps make: 4 + 3 frets is a major chord. */
const STACKS: Record<string, string> = { '4,3': 'major', '3,4': 'minor', '3,3': 'diminished', '4,4': 'augmented' }
