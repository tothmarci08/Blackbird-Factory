import { useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { Choices } from '../../components/Choices/Choices'
import { Explained } from '../../components/Explained/Explained'
import { IntervalCard, intervalColors } from '../../components/IntervalCard/IntervalCard'
import { INTERVAL_SHORT } from '../../components/IntervalCard/intervalCopy'
import { Lessons } from '../../components/Lessons/Lessons'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { OvertoneMatch } from '../../components/OvertoneMatch/OvertoneMatch'
import { OvertoneRow } from '../../components/OvertoneRow/OvertoneRow'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { Waves } from '../../components/Waves/Waves'
import { useExplore } from '../../explore/ExploreContext'
import {
  CHORDS, INTERVALS, SCALES, fretCount, hertzText, labelSemitones, midiAt, overtoneMatches, pitchClass, pitchClassAt, plainLabel, ratioOf, rootMidi, rootNameFor, scaleWords, spell,
  toneColorVar, toneHertz, toneName, tones, type FretPosition,
} from '../../music'
import { useSettings, useSound } from '../../settings/SettingsContext'
import { fillText } from '../shared/fillText'
import { listWords } from '../shared/sentences'
import { describeNote, toneMarks } from '../shared/toneMarks'

/** Smoothest first, by how soon the waves meet. */
const BLENDING = ['5', '4', '3', '6', 'b3', 'b6']
const RUBBING = ['2', 'b7', '7', 'b2', 'b5']
const options = (labels: string[]) => labels.map((id) => ({ id, name: `${id} · ${INTERVALS.find((i) => i.short === id)!.name}` }))

/** What an interval is, starting from what a note is. Every other page builds on this one. */
export function IntervalsPage() {
  const { selection } = useExplore()
  return <IntervalView key={`${selection.root}-${selection.interval}`} />
}

function IntervalView() {
  const { selection, select, hrefTo } = useExplore()
  const { settings } = useSettings()
  const play = useSound()
  const [clicked, setClicked] = useState<FretPosition | null>(null)

  const { root, interval } = selection
  const semitones = labelSemitones(interval)
  const pair = spell(root, tones(`1 ${interval}`), settings.accidental)
  const [low, high] = [pair[0]!, pair[1]!]
  const name = toneName(interval)
  const hz = (s: number) => hertzText(toneHertz(root, s))
  const fill = (text: string) => fillText(text, low.name, root)

  const matches = overtoneMatches(semitones)
  const flipped = plainLabel(12 - (semitones % 12))
  const waveOf = (label: string) => ({ name: fill(`{${label}}`), semitones: labelSemitones(label), color: toneColorVar(label) })

  const samePitch = (label: string) => pitchClass(labelSemitones(label)) === pitchClass(semitones)
  const chords = CHORDS.filter((c) => c.tones.some((t) => samePitch(t.label)))
  const scales = SCALES.filter((s) => s.tones.some((t) => samePitch(t.label)))

  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>
            {low.name} to {high.name}: {name}
          </h2>
          <p>
            <Explained>An interval is the distance between two notes. Chords and scales are made of these.</Explained>
          </p>
        </div>
        <RootPicker
          root={root}
          onPick={(pc) => select({ root: pc })}
          nameOf={(pc) => rootNameFor(pc, tones(`1 ${interval}`), settings.accidental)}
        />
        <Choices label="Blend" options={options(BLENDING)} value={interval} onPick={(id) => select({ interval: id })} />
        <Choices label="Rub" options={options(RUBBING)} value={interval} onPick={(id) => select({ interval: id })} />
      </div>

      <BoardBand
        marks={toneMarks({ tones: pair, frets: settings.frets, labels: settings.labels })}
        onPositionClick={(pos) => {
          setClicked(pos)
          play(midiAt(pos))
        }}
        label={`Fretboard showing ${low.name} and ${high.name}`}
        caption={
          clicked
            ? describeNote(pitchClassAt(clicked), pair, `${low.name} to ${high.name}`)
            : `From any red ${low.name}, go up ${fretCount(semitones)} on the same string and you land on ${high.name}. Other strings give you the same distance as a shape.`
        }
      />

      <Lessons
        items={[
          {
            title: 'A note is a speed',
            body: (
              <>
                <p>
                  Pluck a string and it swings back and forth. Each swing pushes the air, your eardrum swings along, and you hear a
                  note. The number of swings per second is measured in <b>hertz</b> (Hz). The open A string swings 110 times a second,
                  so it is 110 Hz.
                </p>
                <p>
                  Your ear hears speed as height. Faster is higher, slower is lower. How <i>hard</i> you pluck only changes how loud it
                  is, not the note, because the string swings wider but not faster.
                </p>
                <p>
                  On this page, {low.name} is {hz(0)} and {high.name} is {hz(semitones)}. So whenever we compare two notes, we are really
                  comparing two speeds. Everything that follows comes from that one fact.
                </p>
              </>
            ),
            short: 'Hertz is swings per second. A note is a speed, and two notes are two speeds at once.',
          },
          {
            title: 'Twice as fast is the same note again',
            body: (
              <>
                <p>
                  Press the 12th fret and the string is exactly half as long, so it swings twice as fast. {low.name} goes from {hz(0)} to{' '}
                  {hz(12)}. Play both together and something odd happens: it hardly sounds like two notes.
                </p>
                <p>
                  Look at the waves. For every swing of the low one, the high one makes exactly two. They start together, and they start
                  together again right after. The high note never does anything the low note’s rhythm doesn't already allow. Your ear
                  hears that as “the same, but higher”.
                </p>
                <p>
                  This distance is the <b>octave</b>, and it's why both notes are called {low.name}. It also means we only need names
                  for the notes <i>between</i> {low.name} and the next {low.name}. After that, the names repeat.
                </p>
              </>
            ),
            visual: (
              <Waves
                notes={[
                  { name: low.name, semitones: 0, color: 'var(--interval-root)' },
                  { name: low.name, semitones: 12, color: 'var(--interval-root)' },
                ]}
              />
            ),
            short: 'Double the speed and you get the same note, an octave higher. On one string that is 12 frets.',
          },
          {
            title: 'Each fret multiplies the speed',
            visual: <NoteRuler tones={pair} hertzOf={(s) => toneHertz(root, s)} />,
            body: (
              <>
                <p>
                  An octave has 12 frets, and together they have to double the speed. All frets should sound like equally big steps. So
                  what does one fret do?
                </p>
                <p>
                  It doesn't <i>add</i> the same number of hertz each time. Look at the numbers above: the first fret adds about{' '}
                  {Math.round(toneHertz(root, 1) - toneHertz(root, 0))} Hz, the last one about{' '}
                  {Math.round(toneHertz(root, 12) - toneHertz(root, 11))}. Each fret <b>multiplies</b> the speed by the same amount,
                  about <b>1.06</b>. Multiply by that 12 times and you have exactly 2.
                </p>
                <h4>Why this matters for you</h4>
                <p>
                  Your ear compares speeds by how many times faster one is, not by how many hertz are between them. 7 frets up is always
                  about 1.5 times as fast, whether you start on {low.name} or any other note. So the same number of frets always gives
                  the same sound of distance. That's why you can slide a chord shape up the neck and it's still the same kind of chord.
                </p>
                <p>
                  That distance, counted in frets, is what we call an <b>interval</b>.
                </p>
              </>
            ),
            short: 'One fret is always 1.06 times as fast. Count the frets and you know how two notes will sound together.',
          },
          {
            title: 'Why some notes blend and others rub',
            visual: (
              <div className="interval-pair">
                <Waves notes={[waveOf('1'), waveOf('5')]} />
                <Waves notes={[waveOf('1'), waveOf('b2')]} />
              </div>
            ),
            body: (
              <>
                <p>
                  Play two notes together and your ear gets both waves at once. On the left is a perfect 5th, {fill('{1} and {5}')}. On
                  the right a minor 2nd, {fill('{1} and {b2}')}.
                </p>
                <p>
                  In the 5th, {fill('{5}')} swings 3 times while {low.name} swings 2 times. Then both are back at the start. This short
                  pattern repeats about {Math.round(toneHertz(root, 0) / 2)} times a second, and your ear hears one steady, calm sound.
                </p>
                <p>
                  In the minor 2nd the speeds are {hz(0)} and {hz(1)}. They are close, but they don't match. Sometimes the waves push
                  together and it's loud, a moment later they push against each other and it's quiet. That happens about{' '}
                  {Math.round(toneHertz(root, 1) - toneHertz(root, 0))} times a second. You hear a wobble, a rub.
                </p>
                <h4>The rule</h4>
                <p>
                  The <b>smaller the whole numbers</b> in the ratio of two speeds, the sooner the waves meet, and the smoother it
                  sounds. 2 : 1 is the smoothest, then 3 : 2, 4 : 3, 5 : 4. Big numbers like 16 : 15 sound rough.
                </p>
                <p>
                  Rough isn't wrong. Calm sounds give music a place to rest, rough ones a reason to move on. A song needs both. How
                  much roughness feels right is also a matter of habit and style.
                </p>
              </>
            ),
            short: 'Small whole-number ratios blend, because the waves meet often. Big ones rub. Music moves between the two.',
          },
          {
            title: 'One string already contains a chord',
            visual: <OvertoneRow rootName={low.name} root={root} />,
            body: (
              <>
                <p>
                  So far we said a string swings at one speed. That's a simplification. It swings as a whole, but at the same time also
                  in two halves, in three thirds, in four quarters and so on. A half swings twice as fast, a third three times as fast.
                </p>
                <p>
                  Each of those adds a quiet, higher note, called an <b>overtone</b>. You don't notice them one by one. They melt into
                  the colour of the sound, and they are why a guitar doesn't sound like a flute. The row above shows the first six in one{' '}
                  {low.name} string.
                </p>
                <p>
                  Now read the names: {listWords([low.name, fill('{3}'), fill('{5}')])}. Those are the notes of the {low.name} major
                  chord. Nobody invented that. The chord plays out loud what a single string already whispers.
                </p>
                <h4>Hear it yourself</h4>
                <p>
                  Touch a string lightly, without pressing, right above the 12th fret, and pluck. Your finger stops the string from
                  swinging as a whole, and only the halves are left: you hear the note 2 times as fast. Above the 7th fret you get 3
                  times, above the 5th fret 4 times. Guitarists call these harmonics.
                </p>
              </>
            ),
            short: 'Every string hides quieter notes at 2, 3, 4, 5 and 6 times its speed. Together they spell a major chord.',
          },
          {
            title: 'Why there are exactly 12 notes',
            body: (
              <>
                <p>
                  After the octave, the cleanest partner of any note is its 5th, at 3 : 2. So start on {low.name} and keep going up a
                  5th, multiplying the speed by 1.5 each time. When it gets too high, halve it. That gives you{' '}
                  {fill('{5}, then {2}, {6}, {3}, {7}')}, and so on.
                </p>
                <p>
                  Each time you find a new note. But after 12 steps something lucky happens: you land almost exactly on {low.name} again.
                  In numbers, 1.5 multiplied by itself 12 times is 129.7, and seven octaves are 128. Only about 1% off. So the search
                  ends by itself, with 12 notes. Put them in order and you have the 12 frets of an octave.
                </p>
                <p>
                  Stop as soon as you have 5 notes in a row and you get a pentatonic scale. With 7 you get a major scale. You'll see that again in{' '}
                  <a href={hrefTo({ page: 'scales' })}>Scales</a>, and the whole loop in the{' '}
                  <a href={hrefTo({ page: 'circle' })}>circle of fifths</a>.
                </p>
                <h4>A small, honest detail</h4>
                <p>
                  That 1% has to go somewhere. So frets are spaced evenly and hit the ratios only almost. A 5th on your guitar is 1.498
                  times as fast instead of 1.5, which nobody notices. A major 3rd is 1.26 instead of 1.25, a touch high. In return, you
                  can play in every key without retuning.
                </p>
              </>
            ),
            short: 'Stack the cleanest interval, the 5th, and after 12 steps you are back where you started. So there are 12 notes.',
          },
          {
            title: `${low.name} to ${high.name}: the ${name}`,
            body: (
              <IntervalCard
                lowName={low.name}
                lowMidi={rootMidi(root)}
                lowHertz={toneHertz(root, 0)}
                label={interval}
                isOwnPage
                {...intervalColors(interval)}
              />
            ),
            short: (
              <>
                {fretCount(semitones)} up. {INTERVAL_SHORT[semitones]} Pick another interval at the top of the page to compare.
              </>
            ),
          },
          {
            title: 'What the two strings share',
            wide: true,
            body: (
              <>
                <p>
                  Here is the deeper reason behind the waves. Both strings have overtones. Below are the first eight of each, in hertz.
                  {matches.length > 0
                    ? ` Where they land on (almost) the same speed, the two notes support each other, and your ear takes it as a sign that they belong together.`
                    : ` Two notes that belong together would land on the same speeds here. These two never do.`}
                </p>
                <OvertoneMatch
                  semitones={semitones}
                  low={{ name: low.name, hertz: toneHertz(root, 0), color: intervalColors(interval).lowColor }}
                  high={{ name: high.name, hertz: toneHertz(root, semitones), color: intervalColors(interval).highColor }}
                />
                <p>
                  {matches.length > 0
                    ? `The first match is ${low.name} × ${matches[0]!.low} and ${high.name} × ${matches[0]!.high}. The lower those numbers, the louder the shared overtone, because the first overtones are the strongest. For an octave the first match is 2 and 1, for a 5th 3 and 2, for a major 3rd 5 and 4. The further you go, the weaker the bond.`
                    : `Instead, some of them land close to each other without matching, and every such pair adds its own little rub. That is the roughness you hear.`}
                </p>
              </>
            ),
            short: matches.length
              ? `${low.name} and ${high.name} share overtones, so they sound related.`
              : `${low.name} and ${high.name} share none of their first eight overtones, so they sound like strangers.`,
          },
          {
            title: 'Turn it upside down',
            body: (
              <>
                <p>
                  Take the lower note, {low.name}, and play it an octave higher instead. Now {high.name} is at the bottom, and the way up
                  to {low.name} is {fretCount(12 - (semitones % 12))}: a{' '}
                  <a href={hrefTo({ root: high.pc, interval: flipped })}>{toneName(flipped)}</a>.
                </p>
                <p>
                  The two always add up to 12 frets: {semitones % 12} + {12 - (semitones % 12)} = 12, because together they fill one
                  octave. So intervals come in pairs that contain the same two note names: a 5th and a 4th, a major 3rd and a minor 6th, a
                  minor 3rd and a major 6th, a 2nd and a 7th. The tritone is its own partner, because 6 + 6 = 12.
                </p>
                <p>
                  Partners sound related. If one blends, the other does too, though the simpler ratio is always the calmer one. This is
                  useful on the guitar: if a note is hard to reach, play it an octave lower and you still have the same two names.
                </p>
              </>
            ),
            short: `Flip an interval and you get 12 minus its frets. ${semitones % 12} becomes ${12 - (semitones % 12)}.`,
          },
          {
            title: 'All intervals side by side',
            wide: true,
            body: (
              <>
                <p>
                  All of them measured from {low.name}, smoothest at the top. You can see how the numbers in the ratio grow as the sound
                  gets rougher.
                </p>
                <div className="table-scroll">
                  <table className="worked">
                    <thead>
                      <tr><th>Interval</th><th>Frets</th><th>Note</th><th>Speed</th><th>Ratio</th><th>How it sounds</th></tr>
                    </thead>
                    <tbody>
                      {[...BLENDING, ...RUBBING].map((label) => {
                        const s = labelSemitones(label)
                        const ratio = ratioOf(s)
                        return (
                          <tr key={label}>
                            <th scope="row">
                              <a href={hrefTo({ interval: label })}>{INTERVALS[s]!.name}</a>
                            </th>
                            <td>{s}</td>
                            <td>{fill(`{${label}}`)}</td>
                            <td>{hz(s)}</td>
                            <td>{s === 6 ? 'none that is simple' : `${ratio.upper} : ${ratio.lower}`}</td>
                            <td>{INTERVAL_SHORT[s]}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ),
          },
          {
            title: "Where you'll meet it, and what to play",
            wide: true,
            body: (
              <>
                <p>
                  <b>In chords on {low.name}:</b>{' '}
                  {chords.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 && ', '}
                      <a href={hrefTo({ page: 'chords', chord: c.id })}>{low.name + c.symbol}</a>
                    </span>
                  ))}
                  {chords.length === 0 && 'none of the common ones, because it rubs too hard against the root'}.
                </p>
                <p>
                  <b>In scales on {low.name}:</b>{' '}
                  {scales.map((s, i) => (
                    <span key={s.id}>
                      {i > 0 && ', '}
                      <a href={hrefTo({ page: 'scales', scale: s.id })}>{scaleWords(s)}</a>
                    </span>
                  ))}
                  .
                </p>
                <h4>On the guitar</h4>
                <ol className="facts">
                  <li>
                    Play {low.name}, then {high.name} {fretCount(semitones)} higher on the same string. Sing or hum the jump.
                  </li>
                  <li>Find the two on neighbouring strings and let them ring together. Is it smooth, or does it rub?</li>
                  <li>
                    Now play a perfect 5th, then this interval, then the 5th again. Going from calm to less calm and back is what a
                    song does all the time.
                  </li>
                  <li>
                    Move the two-note shape to another place on the same two strings. The notes change, the sound of the distance
                    doesn't.
                  </li>
                </ol>
              </>
            ),
          },
        ]}
      />
    </article>
  )
}
