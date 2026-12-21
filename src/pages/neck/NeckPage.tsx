import { useMemo, useState } from 'react'
import { Fretboard } from '../../components/Fretboard'
import { PITCH_CLASSES, STANDARD_TUNING, midiAt, noteName, pitchClassAt, positionsOf, type FretPosition } from '../../music'
import { useSettings, useSound } from '../../settings/SettingsContext'
import { neckMarks, type NeckView } from './neckMarks'
import './NeckPage.css'

/**
 * The first page: the neck as a map. Pick a note and see everywhere it lives,
 * or show every note and see how they relate to it.
 */
export function NeckPage() {
  const { settings } = useSettings()
  const play = useSound()
  const [root, setRoot] = useState(0)
  const [view, setView] = useState<NeckView>('one')
  const [naturalOnly, setNaturalOnly] = useState(false)

  const name = noteName(root, settings.accidental)
  const marks = useMemo(
    () => neckMarks({ root, view, naturalOnly, frets: settings.frets, labels: settings.labels, accidental: settings.accidental }),
    [root, view, naturalOnly, settings.frets, settings.labels, settings.accidental],
  )

  function pickRoot(pc: number) {
    setRoot(pc)
    play(48 + pc)
  }

  function onPositionClick(pos: FretPosition) {
    setRoot(pitchClassAt(pos))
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
    <article className="neck-page">
      <div className="wrap neck-page__intro">
        <h2>Every {name} on the neck</h2>
        <p className="neck-page__idea">
          There are only 12 notes. They repeat across the strings and again every 12 frets, so once you can find one note,
          you can find it everywhere.
        </p>

        <div className="neck-page__controls">
          <div className="root-picker" role="group" aria-label="Choose a note">
            {PITCH_CLASSES.map((pc) => (
              <button key={pc} type="button" className="root-picker__btn" aria-pressed={pc === root} onClick={() => pickRoot(pc)}>
                {noteName(pc, settings.accidental)}
              </button>
            ))}
          </div>
          <div className="neck-page__view">
            <div className="seg" role="group" aria-label="What to show">
              <button type="button" aria-pressed={view === 'one'} onClick={() => setView('one')}>
                Only {name}
              </button>
              <button type="button" aria-pressed={view === 'all'} onClick={() => setView('all')}>
                All notes
              </button>
            </div>
            {view === 'all' && (
              <label className="check">
                <input type="checkbox" checked={naturalOnly} onChange={(e) => setNaturalOnly(e.target.checked)} />
                Hide sharps and flats
              </label>
            )}
          </div>
        </div>
      </div>

      <section className="board-band" aria-label="Fretboard">
        <div className="board-band__scroll">
          <Fretboard
            frets={settings.frets}
            marks={marks}
            onPositionClick={onPositionClick}
            label={`Guitar fretboard showing every ${name}`}
          />
        </div>
        <p className="board-band__caption">
          {caption} Click any note to make it the new root{settings.sound ? ' and hear it' : ''}.
        </p>
      </section>

      <div className="wrap neck-page__body">
        <section>
          <h3>Where {name} lives</h3>
          <p className="mute">Between the open strings and the 12th fret, {name} is here. Above fret 12 it all repeats.</p>
          <table className="where-table">
            <tbody>
              {byString.map(({ string, frets }) => (
                <tr key={string.index}>
                  <th scope="row">{string.name} string</th>
                  <td>{frets.map((f) => (f === 0 ? 'open' : `fret ${f}`)).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h3>How the neck works</h3>
          <ul className="facts">
            <li>
              Each fret is one <b>half step</b>. Two frets is a <b>whole step</b>.
            </li>
            <li>
              Between every pair of natural notes there is a sharp or flat, except <b>B to C</b> and <b>E to F</b>, which are
              only one fret apart.
            </li>
            <li>
              Strings are tuned five frets apart, so the 5th fret of one string is the same note as the next open string. The
              exception is <b>G to B</b>, which is four frets apart. That one quirk is why shapes shift when they cross onto the B
              string.
            </li>
            <li>
              At the <b>12th fret</b> everything repeats an octave higher. The dots at 3, 5, 7, 9 and 12 are your map.
            </li>
          </ul>
        </section>

        <section>
          <h3>Octave shapes</h3>
          <ul className="facts">
            <li>
              <b>Two strings up, two frets up</b> is the same note an octave higher. From the low E or A string, this takes you to
              the D or G string.
            </li>
            <li>
              When the jump crosses the B string, go <b>three frets up</b> instead. That's the G to B quirk again.
            </li>
            <li>
              From the low E string, <b>three strings up and three frets back</b> (on the G string) is also an octave.
            </li>
          </ul>
        </section>

        <section>
          <h3>On the guitar</h3>
          <ol className="facts">
            <li>Play every {name} from the table above, low to high, and say its name out loud as you play it.</li>
            <li>Find {name} on the low E string, then use the octave shape to find it on the D string without looking here.</li>
            <li>Do the same for a new note each day. Start with the natural notes on the low E and A strings.</li>
          </ol>
        </section>
      </div>
    </article>
  )
}
