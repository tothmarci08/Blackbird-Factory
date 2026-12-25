import type { ReactNode } from 'react'
import type { FretPosition } from '../../music'
import { useSettings } from '../../settings/SettingsContext'
import { Explained } from '../Explained/Explained'
import { Fretboard, type FretMark, type Hand } from '../Fretboard'
import './BoardBand.css'

interface BoardBandProps {
  marks: ReadonlyMap<string, FretMark>
  /** How to hold what is picked out: rings, finger numbers, bars and crosses. */
  hand?: Hand
  /** Buttons above the neck that change what it shows, such as chord shapes. */
  controls?: ReactNode
  onPositionClick: (pos: FretPosition) => void
  /** Describes what the board shows, for screen readers. */
  label: string
  /** One or two sentences under the neck that say what you're looking at. */
  caption: ReactNode
  /**
   * Given when a shape or chord is picked further down the page: goes back to showing everything. While it
   * is, the board stays on screen, so you can compare the choices further down the page.
   */
  onReset?: () => void
}

/** The full-width fretboard strip that every Explore page is built around. */
export function BoardBand({ marks, hand, controls, onPositionClick, label, caption, onReset }: BoardBandProps) {
  const { settings } = useSettings()
  return (
    <section className={onReset ? 'board-band is-pinned' : 'board-band'} aria-label="Fretboard">
      {controls && <div className="board-band__controls">{controls}</div>}
      <div className="board-band__scroll">
        <Fretboard frets={settings.frets} marks={marks} hand={hand} onPositionClick={onPositionClick} label={label} />
      </div>
      <p className="board-band__caption" aria-live="polite">
        <Explained>{caption}</Explained>
        {onReset && (
          <button type="button" className="board-band__reset" onClick={onReset}>
            Show everything
          </button>
        )}
      </p>
    </section>
  )
}
