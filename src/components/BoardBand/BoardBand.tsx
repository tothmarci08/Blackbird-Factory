import type { ReactNode } from 'react'
import type { FretPosition } from '../../music'
import { useSettings } from '../../settings/SettingsContext'
import { Fretboard, type FretMark } from '../Fretboard'
import './BoardBand.css'

interface BoardBandProps {
  marks: ReadonlyMap<string, FretMark>
  onPositionClick: (pos: FretPosition) => void
  /** Describes what the board shows, for screen readers. */
  label: string
  /** One or two sentences under the neck that say what you're looking at. */
  caption: ReactNode
  /**
   * Given when one shape or chord is picked out: goes back to showing everything. While it
   * is, the board stays on screen, so you can compare the choices further down the page.
   */
  onReset?: () => void
}

/** The full-width fretboard strip that every Explore page is built around. */
export function BoardBand({ marks, onPositionClick, label, caption, onReset }: BoardBandProps) {
  const { settings } = useSettings()
  return (
    <section className={onReset ? 'board-band is-pinned' : 'board-band'} aria-label="Fretboard">
      <div className="board-band__scroll">
        <Fretboard frets={settings.frets} marks={marks} onPositionClick={onPositionClick} label={label} />
      </div>
      <p className="board-band__caption" aria-live="polite">
        {caption}
        {onReset && (
          <button type="button" className="board-band__reset" onClick={onReset}>
            Show everything
          </button>
        )}
      </p>
    </section>
  )
}
