import { useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { BuildingBlocks } from '../../components/BuildingBlocks/BuildingBlocks'
import { ChordDiagram } from '../../components/ChordDiagram/ChordDiagram'
import { ChangeList } from '../../components/ChangeList/ChangeList'
import { Choices } from '../../components/Choices/Choices'
import { Explained } from '../../components/Explained/Explained'
import { IntervalCard } from '../../components/IntervalCard/IntervalCard'
import { Lessons } from '../../components/Lessons/Lessons'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { ScaleFormula } from '../../components/ScaleFormula/ScaleFormula'
import { ShapeBreakdown } from '../../components/ShapeBreakdown/ShapeBreakdown'
import { Waves } from '../../components/Waves/Waves'
import { useExplore } from '../../explore/ExploreContext'
import { term } from '../../glossary/terms'
import {
  CHORDS, chordType, commonVoicing, findVoicings, fretCount, gapName, keysWithChord, lowestFret, meetingPoints, midiAt, pitchClassAt, rootNameFor, spell, spellTones,
  plainLabel, rootMidi, toneColorVar, toneHertz, toneName, voicingKeys, voicingPositions, voicingText, type ChordGroup, type FretPosition, type SpelledTone,
} from '../../music'
import { usePlayNotes, useSettings, useSound } from '../../settings/SettingsContext'
import { fillText } from '../shared/fillText'
import { chordHand, holdText, placeText } from '../shared/hands'
import { keepInView } from '../shared/keepInView'
import { changeSentence, listWords } from '../shared/sentences'
import { describeNote, toneMarks } from '../shared/toneMarks'
import { CHORD_COPY, CHORD_EXAMPLE, CHORD_NAME_TERMS, CHORD_READING, TONE_ROLES } from './chordCopy'

const GROUPS: { id: ChordGroup; label: string; about: string }[] = [
  { id: 'triad', label: 'Basics', about: 'triad' },
  { id: 'seventh', label: 'Sevenths', about: 'seventhChord' },
  { id: 'colour', label: 'Colours', about: 'colour' },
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
  /** The shape on the neck, "usual" for the most common one, or null to show every note alike. */
  const [picked, setPicked] = useState<number | 'usual' | null>('usual')
  /** True after picking from the cards further down, where the neck has to follow. */
  const [pinned, setPinned] = useState(false)
  const [clicked, setClicked] = useState<FretPosition | null>(null)

  const type = chordType(selection.chord)
  const tones = spell(selection.root, type.tones, settings.accidental)
  const rootName = tones[0]!.name
  const title = `${rootName} ${type.name}`
  const symbol = rootName + type.symbol
  const copy = CHORD_COPY[type.id]
  const voicings = findVoicings(selection.root, type.id, settings.frets)
  const usual = commonVoicing(voicings)
  const shapeIndex = picked === 'usual' ? usual : picked
  // The neck can get shorter while a high shape is selected.
  const shape = shapeIndex === null ? undefined : voicings[shapeIndex]
  const marks = toneMarks({ tones, frets: settings.frets, labels: settings.labels, focus: shape && voicingKeys(shape) })
  const keys = keysWithChord(selection.root, type.id, settings.accidental)
  const fill = (text: string) => fillText(text, rootName, selection.root)
  const meetings = meetingPoints(...tones.map((t) => t.semitones))

  // The chord to compare with. Major has no simpler chord, so it is held against minor.
  const relative = chordType(type.parent ?? 'min')
  const relativeTones = spellTones(rootName, relative.tones)
  const shared = tones.filter((t) => relativeTones.some((r) => r.pc === t.pc))
  const fresh = tones.filter((t) => !shared.includes(t))

  const example = CHORD_EXAMPLE[type.id].chords.map(([step, id]) => {
    const name = fill(`{${step}}`)
    return { symbol: name + chordType(id).symbol, tones: spellTones(name, chordType(id).tones) }
  })

  // The string-by-string table follows the picked shape, or shows the most common one.
  const shown = shape ?? voicings[usual]!
  const played = voicingPositions(shown).map(pitchClassAt)
  const missing = tones.filter((t) => !played.includes(t.pc))

  function onPositionClick(pos: FretPosition) {
    setClicked(pos)
    play(midiAt(pos))
  }

  function pickShape(i: number) {
    setClicked(null)
    setPicked(i)
    playNotes(voicingPositions(voicings[i]!).map(midiAt))
  }

  const caption = clicked
    ? describeNote(pitchClassAt(clicked), tones, title)
    : shape
      ? `${shapeIndex === usual ? `The most common way to hold ${symbol}` : `Another way to hold ${symbol}`}: ${holdText(shape)}`
      : `Every ${listWords(tones.map((t) => t.name))} on the neck. Pick a shape above to see how to hold it.`

  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>{title}</h2>
          <span className="page-title__symbol">{symbol}</span>
          <p>
            <Explained>{copy.idea}</Explained>
          </p>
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
              about={g.about}
              options={CHORDS.filter((c) => c.group === g.id)}
              value={type.id}
              onPick={(chord) => select({ chord })}
            />
          ))}
        </div>
      </div>

      <BoardBand
        marks={marks}
        hand={shape && chordHand(shape)}
        controls={
          <Choices
            label="How to hold it"
            about="shape"
            options={[
              ...voicings.map((v, i) => ({ id: String(i), name: `${v.family} shape · ${placeText(v)}` })),
              { id: 'all', name: 'Every note' },
            ]}
            value={shape ? String(shapeIndex) : 'all'}
            onPick={(id) => {
              if (id !== 'all') return pickShape(Number(id))
              setClicked(null)
              setPicked(null)
            }}
          />
        }
        onPositionClick={onPositionClick}
        label={`Fretboard showing ${title}`}
        caption={caption}
        onReset={
          pinned
            ? () => {
                setPinned(false)
                setPicked(null)
              }
            : undefined
        }
      />

      <Lessons
        items={[
          {
            title: 'What this chord is, and how to read its name',
            visual: <BuildingBlocks tones={tones} kind="chord" root={selection.root} />,
            body: (
              <>
                <p>
                  A chord is several notes ringing at the same time. {title} has {tones.length}: {listWords(tones.map((t) => t.name))}.
                  The numbers in hertz (Hz) are speeds, how many times per second each string swings. Higher numbers sound higher.
                </p>
                <p>
                  The most important note is the <b>root</b>, {rootName}. It gives the chord its name, and your ear measures all the
                  others from it. That's why every other note has a number instead of only a name. The number tells you its distance from
                  the root, and the distance is what you actually hear.
                </p>
                <h4>Reading “{symbol}”</h4>
                <p>{fill(CHORD_READING[type.id])}</p>
                {CHORD_NAME_TERMS[type.id].map((id) => (
                  <p key={id}>
                    <b>Why “{term(id).word.toLowerCase()}”?</b> {term(id).name}
                  </p>
                ))}
                <p className="mute">
                  Is hertz or the word interval new to you? Read <a href={hrefTo({ page: 'intervals' })}>why notes fit together</a>{' '}
                  first. This page builds on it.
                </p>
              </>
            ),
            short: `${symbol} means ${listWords(tones.map((t) => t.name))}: ${tones.map((t) => t.label).join(', ')} counted from ${rootName}.`,
          },
          {
            title: 'Where the notes come from',
            visual: <ScaleFormula picked={tones} />,
            body: (
              <>
                <p>
                  Above are the seven notes of the <a href={hrefTo({ page: 'scales', scale: 'major' })}>{rootName} major scale</a>,
                  numbered in order. Musicians use this scale as a ruler. Every chord is described by which numbers you take, and whether
                  you change any of them.
                </p>
                <p>
                  The recipe for {title} is <b>{tones.map((t) => t.label).join(' – ')}</b>. A number alone means:
                  take that note as it is. A <b>b</b> in front (say “flat”) means one fret lower, a <b>#</b> (say “sharp”) one fret higher.
                  {tones.some((t) => t.label === '9') && ' After 7 the scale starts again, so 8 is the root and 9 is the 2, an octave up.'}
                </p>
                <p>
                  Why skip numbers? Neighbours in the scale are only 1 or 2 frets apart, and played together they rub. Every second note
                  is 3 or 4 frets apart, and those distances blend. So 1, 3, 5 is the simplest way to get three notes that sound good
                  together. All other chords change that basic idea a little, or add to it.
                </p>
                <p>
                  The recipe works from every root. Take the major scale of any other note, pick the same numbers, and you have that{' '}
                  {type.name === 'power chord' ? 'power chord' : `${type.name} chord`}.
                </p>
              </>
            ),
            short: `The recipe is ${tones.map((t) => t.label).join(' – ')}, picked from the major scale. It works for all 12 roots.`,
          },
          {
            title: 'Count it out on one string',
            visual: <NoteRuler tones={tones} hertzOf={(s) => toneHertz(selection.root, s)} />,
            body: (
              <>
                <p>
                  Start on <b>{rootName}</b>.{' '}
                  {tones.slice(1).map((t, i) => {
                    const gap = t.semitones - tones[i]!.semitones
                    return (
                      <span key={t.label}>
                        {i === 0 ? 'Count up' : 'Then go up'} {fretCount(gap)} (a {gapName(gap)}) to <b>{t.name}</b>
                        {i === 0 ? '. ' : `. That is ${t.semitones} above ${rootName}, the ${toneName(t.label)}. `}
                      </span>
                    )
                  })}
                </p>
                <p>
                  So there are two ways to look at the same chord. You can measure each note <b>from the root</b>:{' '}
                  {tones.slice(1).map((t) => t.semitones).join(' and ')} frets. Or you can measure <b>from note to note</b>:{' '}
                  {tones.slice(1).map((t, i) => t.semitones - tones[i]!.semitones).join(' + ')} frets. The first tells you what each note does,
                  the second how the chord is stacked.
                </p>
                <p>
                  The pattern of gaps is the chord's fingerprint. Move it to any other note and you get the same kind of chord with a
                  different name, because every fret multiplies the speed by the same amount.
                </p>
              </>
            ),
            short: `The stack is ${tones.slice(1).map((t, i) => t.semitones - tones[i]!.semitones).join(' + ')} frets. The same stack on another root gives the same kind of chord.`,
          },
          {
            title: 'Every distance in this chord, explained',
            wide: true,
            body: (
              <>
                <p>
                  A chord is only as calm or tense as the distances inside it. So let's look at each one: first every note measured from the
                  root {rootName}, then the gaps between neighbours. In each picture, count how often the waves meet at a dashed line.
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
              </>
            ),
            short: 'The root and one other note give you a distance. All the distances together give you the sound of the chord.',
          },
          {
            title: 'All the notes at once: why it sounds this way',
            visual: (
              <Waves
                notes={tones.map((t) => ({ name: t.name, semitones: t.semitones, color: toneColorVar(t.label) }))}
                caption={
                  meetings.length > 0
                    ? `All ${tones.length} waves start together again after every ${meetings[0]} swings of ${rootName}: ${meetings.length === 1 ? 'once' : `${meetings.length} times`} in this picture.`
                    : `The ${tones.length} waves never all start together again in this picture. There may be order between two of them, but not between all.`
                }
              />
            ),
            body: (
              <>
                {copy.why.map((text) => (
                  <p key={text}>{fill(text)}</p>
                ))}
                <p>
                  Compare this picture with other chords. In a <a href={hrefTo({ chord: 'maj' })}>major</a> chord all waves meet 3 times, in a{' '}
                  <a href={hrefTo({ chord: 'min' })}>minor</a> chord once, in a <a href={hrefTo({ chord: 'dim' })}>diminished</a> chord never.
                  That is the order from calm to restless.
                </p>
              </>
            ),
            short: copy.idea,
          },
          {
            title: `${symbol} next to ${rootName + relative.symbol}`,
            visual: (
              <div className="compare">
                <b>{rootName + relative.symbol}</b>
                <BuildingBlocks tones={relativeTones} kind="chord" root={selection.root} />
                <b>{symbol}</b>
                <BuildingBlocks tones={tones} kind="chord" root={selection.root} />
              </div>
            ),
            body: (
              <>
                <p>
                  The best way to understand a chord is to compare it with one you know. Here it is next to{' '}
                  <a href={hrefTo({ chord: relative.id })}>
                    {rootName} {relative.name}
                  </a>
                  . {changeSentence(relative.tones, tones)}
                </p>
                <p>
                  {listWords(shared.map((t) => t.name))} {shared.length === 1 ? 'is' : 'are'} in both. So whatever sounds different comes only
                  from the change.
                  {fresh.map((t) => ` ${t.name}, the ${t.label}: ${TONE_ROLES[t.label]}`)}
                </p>
                <p>
                  Play the two one after the other a few times. When you can hear that change with your eyes closed, you know this chord by
                  its sound and not only by its shape.
                </p>
              </>
            ),
            short: changeSentence(relative.tones, tones),
          },
          {
            title: 'What it does in a song',
            visual: (
              <div className="card-row" style={{ gridTemplateColumns: `repeat(${example.length}, minmax(0, 1fr))`, maxWidth: 720 }}>
                {example.map((c, i) => (
                  <div key={i} className={c.symbol === symbol ? 'card is-current' : 'card'}>
                    <b>{c.symbol}</b>
                    <small>{c.tones.map((t) => t.name).join(' ')}</small>
                  </div>
                ))}
              </div>
            ),
            body: (
              <>
                <p>{copy.where}</p>
                <p>
                  A chord gets its meaning from what comes before and after it. Play the example above slowly. {fill(CHORD_EXAMPLE[type.id].text)}
                </p>
                <h4>What happens to the notes</h4>
                <p>
                  Notes that stay hold two chords together. Notes that move by a single fret give direction, because 1 fret is the strongest
                  pull there is.
                </p>
                <ChangeList chords={example} />
                {keys.length > 0 && (
                  <>
                    <h4>Keys it belongs to</h4>
                    <p>
                      {symbol} uses only notes from{' '}
                      {keys.map(({ key, numeral }, i) => (
                        <span key={key.name}>
                          {i > 0 && (i === keys.length - 1 ? ' and ' : ', ')}
                          <a href={hrefTo({ page: 'circle', root: key.root, mode: 'major' })}>{key.name}</a> (as the {numeral})
                        </span>
                      ))}
                      . The numeral says on which step of the key it sits. It's the same chord every time, but its job changes with the key.
                    </p>
                  </>
                )}
              </>
            ),
            short: 'A chord is not happy, sad or tense alone. Its neighbours decide whether it rests or moves.',
          },
          {
            title: 'Shapes to play, and what your fingers do',
            wide: true,
            body: (
              <>
                <p>
                  Pick a shape to see it on the neck. The buttons above the neck do the same, so you don't have to come down here for it.
                </p>
                <h4>Why they are called C, A, G, E and D shape</h4>
                <p>
                  Each shape is named after the open chord it comes from, not after the chord you are playing. {symbol} in “A shape” means: it
                  looks like an open A chord, moved up until its root is {rootName}. When you move an open chord up, the nut can't stop the
                  open strings any more. Your index finger has to do that, often flat across several strings. That is a barre.
                </p>
                <h4>How to read the boxes</h4>
                <p>
                  A box is the neck standing upright: the thick low E string on the left, the thin one on the right. The dots are your
                  fingertips, a ring above a string means it rings open, and × means don't play it. A number on the side is the fret of the top
                  row. The short form {voicingText(shown)} says the same in one line: one fret per string, from low E to high e.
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
                        setPinned(true)
                        keepInView(e.currentTarget)
                      }}
                    >
                      <ChordDiagram voicing={v} tones={tones} />
                      <b>{v.family} shape</b>
                      <small>{v.open ? 'open strings' : `from fret ${lowestFret(v)}`}</small>
                    </button>
                  ))}
                </div>
                <h4>
                  The {shown.family} shape, string by string ({voicingText(shown)})
                </h4>
                <ShapeBreakdown voicing={shown} tones={tones} />
                <p>
                  The fingers are a suggestion. They follow the usual rule: index finger on the lowest fret, then one finger per fret. If another
                  finger feels better or makes the next chord easier to reach, use that.
                </p>
                {voicingPositions(shown).length > tones.length && (
                  <p>
                    You play {voicingPositions(shown).length} strings, but the chord has only {tones.length} different notes. So some appear
                    twice, in different octaves. That is fine: a note twice as fast is still the same note. It makes the chord fuller, not
                    different.
                  </p>
                )}
                {missing.length > 0 && (
                  <p>
                    This shape leaves out {listWords(missing.map((t) => `${t.name}, the ${t.label}`))}. The 5th is the one note you can drop. It
                    blends so well with the root that it already rings along inside the {rootName} string as an overtone, 3 times as fast.
                  </p>
                )}
              </>
            ),
            short: 'A shape is only a handy way to reach the notes. Any set of strings that gives you these notes is this chord.',
          },
          {
            title: 'Questions you might have',
            body: (
              <>
                <h4>Does the order of the notes matter?</h4>
                <p>
                  Not for the name. {listWords(tones.map((t) => t.name))} in any order is {symbol}. But the <b>lowest</b> note matters for the
                  sound, because your ear measures from the bottom. With {rootName} at the bottom it sounds settled. With{' '}
                  {tones[1]!.name} at the bottom it is the same chord, but lighter and less final. That is called an <b>inversion</b>, and it's
                  written {symbol}/{tones[1]!.name}: the chord, then the bass note. All shapes above have the root in the bass.
                </p>
                <h4>Why does the same chord sound different higher up?</h4>
                <p>
                  The distances are the same, so it has the same character. But all speeds are higher, and the octaves are spread differently
                  over the strings. It's like the same sentence said by another voice.
                </p>
                <h4>How do I find the root of a shape?</h4>
                <p>
                  Look for the red dots. In every shape here, the lowest string you play is the root. So if you know the notes on the low E, A
                  and D strings, you can name any chord you play and move it to any other root.
                </p>
                <h4>Do I have to think about all this while playing?</h4>
                <p>
                  No. Understand it once here, then listen for it on the guitar. The aim is to hear “ah, that's the {tones[1]!.label}” without
                  counting.
                </p>
              </>
            ),
            short: 'The same notes in any order are the same chord. The lowest note decides how settled it feels.',
          },
          {
            title: 'On the guitar',
            wide: true,
            body: (
              <ol className="facts">
                <li>
                  Play {symbol} as <b>{voicingText(voicings[0]!)}</b>. Then pick it one string at a time and say each note and its number, using
                  the table above.
                </li>
                <li>
                  Play only the {rootName} and the {tones[1]!.name}, then only the {rootName} and the {tones[tones.length - 1]!.name}. Hear what each
                  one adds. Then play the full chord again.
                </li>
                <li>
                  Switch between {rootName + relative.symbol} and {symbol}. Find the finger that makes the difference.
                </li>
                <li>
                  Play the example: {example.map((c) => c.symbol).join(', ')}. Stop on {symbol} for a while. Does it want to go somewhere?
                </li>
                <li>Find a second {symbol} higher up the neck and say which strings have the {rootName}.</li>
              </ol>
            ),
          },
        ]}
      />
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
