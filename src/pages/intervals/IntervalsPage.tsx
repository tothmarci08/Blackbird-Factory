import { useRef, useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { Choices } from '../../components/Choices/Choices'
import { IntervalCard, intervalColors } from '../../components/IntervalCard/IntervalCard'
import { NoteRuler } from '../../components/NoteRuler/NoteRuler'
import { OvertoneRow } from '../../components/OvertoneRow/OvertoneRow'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { WavePair } from '../../components/WavePair/WavePair'
import { useExplore } from '../../explore/ExploreContext'
import {
  CHORDS, INTERVALS, SCALES, fretCount, hertzText, labelSemitones, midiAt, pitchClass, pitchClassAt, rootMidi, rootNameFor, scaleWords, spell,
  toneHertz, toneName, tones, type FretPosition,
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
  const basics = useRef<HTMLElement>(null)
  const [clicked, setClicked] = useState<FretPosition | null>(null)

  const { root, interval } = selection
  const semitones = labelSemitones(interval)
  const pair = spell(root, tones(`1 ${interval}`), settings.accidental)
  const [low, high] = [pair[0]!, pair[1]!]
  const name = toneName(interval)
  const hz = (s: number) => hertzText(toneHertz(root, s))
  const fill = (text: string) => fillText(text, low.name, root)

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
          <p>An interval is the distance between two notes. Chords and scales are made of these.</p>
          <button type="button" className="link-button" onClick={() => basics.current?.scrollIntoView({ behavior: 'smooth' })}>
            New to this? Start from the beginning
          </button>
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

      <div className="wrap page-body">
        <div className="page-body__wide">
          <IntervalCard
            lowName={low.name}
            lowMidi={rootMidi(root)}
            lowHertz={toneHertz(root, 0)}
            label={interval}
            isOwnPage
            {...intervalColors(interval)}
          />
        </div>

        <section>
          <h3>Where you'll meet it</h3>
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
        </section>

        <section>
          <h3>On the guitar</h3>
          <ol className="facts">
            <li>
              Play {low.name}, then {high.name} {fretCount(semitones)} higher on the same string. Sing or hum the jump.
            </li>
            <li>Find the two on neighbouring strings and let them ring together. Is it smooth, or does it rub?</li>
            <li>Move that two-note shape to another place on the same two strings. The notes change, the sound of the distance doesn't.</li>
          </ol>
        </section>

        <section className="page-body__wide" ref={basics}>
          <h2>From the beginning: why notes fit together</h2>
          <p className="mute">Six short steps. Everything else in the app builds on them.</p>
        </section>

        <section>
          <h3>1. A note is a speed</h3>
          <p>
            Pluck a string and it swings back and forth. The number of swings per second is measured in <b>hertz</b> (Hz). Your
            ear hears faster as higher. The open A string swings 110 times a second, so it is 110 Hz.
          </p>
          <p>
            On this page {low.name} is {hz(0)}. Pressing a fret makes the string shorter, a shorter string swings faster, and
            the note goes up.
          </p>
        </section>

        <section>
          <h3>2. Twice as fast is the same note again</h3>
          <p>
            Press the 12th fret and the string is exactly half as long. It swings twice as fast: {low.name} goes from {hz(0)} to{' '}
            {hz(12)}. Every swing of the low note lines up with every second swing of the high one, so they sound like the same
            note, higher. That is an <b>octave</b>, and it is why both are called {low.name}.
          </p>
        </section>

        <section className="page-body__wide">
          <h3>3. Each fret multiplies the speed</h3>
          <p>
            12 frets have to double the speed in equal steps. So each fret multiplies it by about <b>1.06</b>. Do that 12 times
            and you have 2. That is why intervals are about <b>multiplying</b>: 7 frets up is always about 1.5 times as fast,
            whichever note you start on. This is what makes a shape sound the same all over the neck.
          </p>
          <NoteRuler tones={pair} hertzOf={(s) => toneHertz(root, s)} />
        </section>

        <section className="page-body__wide">
          <h3>4. Notes blend when their waves meet often</h3>
          <p>
            Play two notes together and your ear gets both waves at once. If they line up again and again after a few swings, it
            hears one calm pattern. If they hardly ever line up, it hears unrest. Compare a perfect 5th with a minor 2nd:
          </p>
          <div className="interval-pair">
            <WavePair lowName={low.name} highName={fill('{5}')} semitones={7} {...intervalColors('5')} />
            <WavePair lowName={low.name} highName={fill('{b2}')} semitones={1} {...intervalColors('b2')} />
          </div>
          <p>
            Neither is right or wrong. Calm gives music a place to rest, and unrest gives it a reason to move. Chords and
            progressions are built from the two.
          </p>
        </section>

        <section className="page-body__wide">
          <h3>5. One string already contains a chord</h3>
          <p>
            A string doesn't only swing as a whole. At the same time it swings in halves, thirds, quarters and so on. Each part
            adds a quiet, higher note, called an <b>overtone</b>. Inside one {low.name} string you find:
          </p>
          <OvertoneRow rootName={low.name} root={root} />
          <p style={{ marginTop: 12 }}>
            {listWords([low.name, fill('{3}'), fill('{5}')])} are the notes of the {low.name} major chord. Nobody made that up: the
            chord spells out loud what one string already whispers. You can hear these on the guitar. Touch a string lightly
            right above the 12th, 7th or 5th fret, without pressing, and pluck. That brings out the notes that are 2, 3 and 4
            times as fast.
          </p>
        </section>

        <section>
          <h3>6. Why there are 12 notes</h3>
          <p>
            The 5th is the cleanest blend after the octave. So start on {low.name} and keep going up a 5th:{' '}
            {fill('{5}, {2}, {6}, {3}')} and so on. After 12 of those steps you are back on {low.name}, almost exactly. On the way
            you visited 12 different notes, and those are the 12 frets of an octave. That loop is the{' '}
            <a href={hrefTo({ page: 'circle' })}>circle of fifths</a>.
          </p>
        </section>

        <section>
          <h3>A small, honest detail</h3>
          <p>
            Twelve equal frets can't hit every ratio perfectly. A 5th on your guitar is 1.498 times as fast instead of 1.5, which
            nobody notices. A major 3rd is 1.26 instead of 1.25, slightly high. We accept that, because equal frets let you play
            in every key without retuning.
          </p>
        </section>
      </div>
    </article>
  )
}
