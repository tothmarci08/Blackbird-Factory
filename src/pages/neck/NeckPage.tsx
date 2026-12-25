import { useMemo, useState } from 'react'
import { BoardBand } from '../../components/BoardBand/BoardBand'
import { Lessons } from '../../components/Lessons/Lessons'
import { RootPicker } from '../../components/RootPicker/RootPicker'
import { Segmented } from '../../components/Segmented/Segmented'
import { useExplore } from '../../explore/ExploreContext'
import { STANDARD_TUNING, frequency, hertzText, midiAt, noteName, pitchClassAt, positionsOf, type FretPosition } from '../../music'
import { useSettings, useSound } from '../../settings/SettingsContext'
import { neckMarks, type NeckView } from './neckMarks'

/**
 * The neck as a map. Pick a note and see everywhere it lives,
 * or show every note and see how they relate to it.
 */
export function NeckPage() {
  const { settings } = useSettings()
  const play = useSound()
  const { selection, select, hrefTo } = useExplore()
  const { root } = selection
  const [view, setView] = useState<NeckView>('one')
  const [naturalOnly, setNaturalOnly] = useState(false)

  const name = noteName(root, settings.accidental)
  const marks = useMemo(
    () => neckMarks({ root, view, naturalOnly, frets: settings.frets, labels: settings.labels, accidental: settings.accidental }),
    [root, view, naturalOnly, settings.frets, settings.labels, settings.accidental],
  )

  function pickRoot(pc: number) {
    select({ root: pc })
    play(48 + pc)
  }

  function onPositionClick(pos: FretPosition) {
    select({ root: pitchClassAt(pos) })
    play(midiAt(pos))
  }

  // Where the root sits on each string, up to fret 12 (above that it repeats).
  const byString = STANDARD_TUNING.map((s) => ({
    string: s,
    frets: positionsOf(root, 12).filter((p) => p.string === s.index).map((p) => p.fret),
  })).reverse()

  const caption =
    view === 'one'
      ? `Red dots are every ${name} from the open strings to fret ${settings.frets}.`
      : settings.labels === 'intervals'
        ? `Red dots are ${name}. Every other note is labelled by its distance from ${name}, coloured by interval.`
        : `Red dots are ${name}. The faint dots are every other note${naturalOnly ? ' without a sharp or flat' : ''}.`

  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>Every {name} on the neck</h2>
          <p>There are only 12 notes, and they repeat. Find one everywhere and you can find them all.</p>
        </div>
        <RootPicker root={root} onPick={pickRoot} nameOf={(pc) => noteName(pc, settings.accidental)} />
        <div className="page-controls">
          <Segmented
            label="What to show"
            value={view}
            onChange={setView}
            options={[
              { value: 'one', label: `Only ${name}` },
              { value: 'all', label: 'All notes' },
            ]}
          />
          {view === 'all' && (
            <label className="check">
              <input type="checkbox" checked={naturalOnly} onChange={(e) => setNaturalOnly(e.target.checked)} />
              Hide sharps and flats
            </label>
          )}
        </div>
      </div>

      <BoardBand
        marks={marks}
        onPositionClick={onPositionClick}
        label={`Guitar fretboard showing every ${name}`}
        caption={`${caption} Click any note to make it the new root${settings.sound ? ' and hear it' : ''}.`}
      />

      <Lessons
        items={[
          {
            title: 'What a fret does',
            body: (
              <>
                <p>
                  Pluck a string and it swings back and forth many times a second. That number is its speed, measured in{' '}
                  <b>hertz</b> (Hz). The open A string swings 110 times a second, so it is 110 Hz. More swings per second sound
                  higher.
                </p>
                <p>
                  Press a fret and you make the swinging part of the string shorter. A shorter string swings faster, so the note
                  goes up. How much faster follows a simple rule: half the length, twice the speed. Two thirds of the length, one
                  and a half times the speed.
                </p>
                <div className="table-scroll">
                  <table className="worked">
                    <thead>
                      <tr><th>On the A string</th><th>String that still swings</th><th>Speed</th><th>Note</th></tr>
                    </thead>
                    <tbody>
                      <tr><th>open</th><td>all of it</td><td>110 Hz</td><td>A</td></tr>
                      <tr><th>fret 5</th><td>about 3/4</td><td>147 Hz (4/3 as fast)</td><td>D</td></tr>
                      <tr><th>fret 7</th><td>about 2/3</td><td>165 Hz (3/2 as fast)</td><td>E</td></tr>
                      <tr><th>fret 12</th><td>exactly 1/2</td><td>220 Hz (twice as fast)</td><td>A again</td></tr>
                    </tbody>
                  </table>
                </div>
                <p>
                  You can check this with a ruler. The 12th fret sits exactly halfway between the nut and the bridge. It also
                  explains why frets get narrower up the neck: each one takes the same <i>share</i> of what is left of the string,
                  and what is left keeps shrinking.
                </p>
                <p>
                  One fret is called a <b>half step</b>, two frets a <b>whole step</b>. Those are the units for measuring every
                  distance in music.
                </p>
              </>
            ),
            short: 'A fret shortens the string. Shorter means faster, and faster means higher. One fret is a half step.',
          },
          {
            title: 'Why there are 12 notes and 7 letters',
            body: (
              <>
                <p>
                  A note and the one twice as fast sound so alike that they share a name. That distance is the <b>octave</b>. Between
                  a note and its octave there are 12 frets, so there are 12 different notes. After that the names start over. Why 12
                  and not 10 or 15? That is explained in{' '}
                  <a href={hrefTo({ page: 'intervals' })}>Intervals</a>, because you need the 5th for it.
                </p>
                <p>
                  There are only 7 letters for those 12 notes: A, B, C, D, E, F, G. The other five sit in between and borrow a
                  letter. A <b>sharp</b> (#) means one fret higher, a <b>flat</b> (b) one fret lower. The note between C and D is one
                  fret above C and one fret below D, so it has two names, C# and Db. It's the same fret and the same sound.
                </p>
                <h4>Why B to C and E to F have nothing in between</h4>
                <p>
                  Seven letters and five notes in between don't fill every gap: there are seven gaps, so two stay empty. Which two? The
                  letters were given to the notes of one particular scale, the one you get by playing only white keys on a piano.
                  That scale has steps of 2, 2, 1, 2, 2, 2, 1 frets from C. The two 1-fret steps are E to F and B to C. There is no
                  fret between them, so there's no note to name.
                </p>
                <p>
                  So don't think of B and C as further apart than they are. They are as close as C and C#. The letters just hide it.
                </p>
              </>
            ),
            short: '12 frets make an octave, so there are 12 notes. Letters are 2 frets apart, except B–C and E–F, which are 1.',
          },
          {
            title: 'How the strings fit together',
            body: (
              <>
                <p>
                  Each string is tuned to start a bit higher than the one below it. From one string to the next is 5 frets, with one
                  exception:
                </p>
                <div className="table-scroll">
                  <table className="worked">
                    <thead>
                      <tr><th>Open string</th><th>Speed</th><th>Same note on the string below</th></tr>
                    </thead>
                    <tbody>
                      {STANDARD_TUNING.map((s, i) => {
                        const below = STANDARD_TUNING[i - 1]
                        return (
                          <tr key={s.index}>
                            <th>{s.name}</th>
                            <td>{hertzText(frequency(s.open))}</td>
                            <td>{below ? `${below.name} string, fret ${s.open - below.open}` : 'the lowest string'}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <p>
                  That's how you tune without a tuner: play fret 5 on one string, and the next open string should sound the same.
                  Between G and B it is fret 4.
                </p>
                <h4>Why 5 frets?</h4>
                <p>
                  You have four fingers for four frets, plus the open string. That covers five notes. The sixth is the next open
                  string, so you can play every note in a row without moving your hand.
                </p>
                <h4>Why is G to B different?</h4>
                <p>
                  Five jumps of 5 frets would be 25 frets, and the two E strings would no longer match: 24 frets is exactly two
                  octaves. Making one jump 4 frets fixes that. Both outer strings are E, and chords that use all six strings fit under
                  one hand. The price: every shape that crosses from the G to the B string shifts by one fret. When a shape looks bent
                  there, this is always the reason.
                </p>
              </>
            ),
            short: 'Strings are 5 frets apart, except G to B, which is 4. That one exception bends every shape that crosses it.',
          },
          {
            title: `Where ${name} lives`,
            body: (
              <>
                <p>
                  Because the strings overlap, {name} shows up on every one of them. Between the open strings and the 12th fret it is
                  here. Above fret 12 everything repeats, one octave higher.
                </p>
                <div className="table-scroll">
                  <table className="worked">
                    <thead>
                      <tr><th>String</th><th>Where</th><th>Speed</th></tr>
                    </thead>
                    <tbody>
                      {byString.map(({ string, frets }) => (
                        <tr key={string.index}>
                          <th scope="row">{string.name}</th>
                          <td>{frets.map((f) => (f === 0 ? 'open' : `fret ${f}`)).join(' and ')}</td>
                          <td>{frets.map((f) => hertzText(frequency(string.open + f))).join(' and ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p>
                  Look at the speeds. Some are the same: that is the same note in two places, and you can choose whichever is closer to
                  your hand. The others are double or half: the same name in another octave. Every {name} on the guitar is one of a
                  few speeds, each twice the one before.
                </p>
              </>
            ),
            short: `Every ${name} is either the exact same pitch in another place, or 2 or 4 times as fast.`,
          },
          {
            title: 'Octave shapes, and why they work',
            body: (
              <>
                <p>
                  You don't have to memorise every {name} separately. If you know one, you can work out the rest, because the
                  distances between strings are fixed. An octave is 12 frets, and moving to a higher string already covers part of
                  them:
                </p>
                <ul className="facts">
                  <li>
                    <b>Two strings up, two frets up.</b> Two strings are 5 + 5 = 10 frets. Add 2 and you have 12. This works from the
                    low E and A strings.
                  </li>
                  <li>
                    <b>Two strings up, three frets up.</b> If you cross from G to B, the two strings are only 5 + 4 = 9 frets, so you need
                    3 more. This works from the D and G strings.
                  </li>
                  <li>
                    <b>Three strings up, three frets back.</b> From low E to G is 5 + 5 + 5 = 15 frets, which is 3 too many. So you go
                    back 3.
                  </li>
                </ul>
                <p>
                  Do you see the pattern? Every shape on the guitar is this same sum: frets you get from changing strings, plus frets
                  you move along the string. Chord shapes and scale shapes work the same way.
                </p>
              </>
            ),
            short: 'Any shape is a sum: 5 frets per string (4 from G to B) plus the frets you move. An octave has to add up to 12.',
          },
          {
            title: 'On the guitar',
            wide: true,
            body: (
              <ol className="facts">
                <li>
                  Play an open string, then its 12th fret, then its 7th. Compare: the 12th sounds like the same note, the 7th like a
                  different one that belongs to it.
                </li>
                <li>Play every {name} from the table, low to high, and say its name out loud as you play it.</li>
                <li>Find {name} on the low E string, then use the octave shape to find it on the D string without looking here.</li>
                <li>
                  Walk along the low E string and say only the letters: E, F, G, A, B, C, D, E. Feel where the two 1-fret steps are.
                </li>
                <li>Pick a new note each day. Start with the letters on the low E and A strings, because most chord shapes start there.</li>
              </ol>
            ),
            short: (
              <>
                Next, see <a href={hrefTo({ page: 'intervals' })}>why some notes fit together</a>, then what you can build on{' '}
                {name}: its <a href={hrefTo({ page: 'chords' })}>chords</a> and <a href={hrefTo({ page: 'scales' })}>scales</a>.
              </>
            ),
          },
        ]}
      />
    </article>
  )
}
