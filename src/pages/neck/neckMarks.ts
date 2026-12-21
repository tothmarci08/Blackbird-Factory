import type { FretMark } from '../../components/Fretboard'
import {
  STANDARD_TUNING,
  intervalBetween,
  intervalColorVar,
  isNatural,
  noteName,
  pitchClassAt,
  positionKey,
  type Accidental,
} from '../../music'

/** "one": only the chosen note. "all": every note, with the chosen note highlighted. */
export type NeckView = 'one' | 'all'

export interface NeckMarkOptions {
  root: number
  view: NeckView
  naturalOnly: boolean
  frets: number
  labels: 'names' | 'intervals'
  accidental: Accidental
}

/** Decides which dots the Neck page draws, and how each one looks. */
export function neckMarks(o: NeckMarkOptions): Map<string, FretMark> {
  const marks = new Map<string, FretMark>()
  for (const s of STANDARD_TUNING) {
    for (let fret = 0; fret <= o.frets; fret++) {
      const pos = { string: s.index, fret }
      const pc = pitchClassAt(pos)
      const interval = intervalBetween(o.root, pc)
      const isRoot = interval.semitones === 0
      const label = o.labels === 'intervals' ? interval.short : noteName(pc, o.accidental)

      if (isRoot) {
        marks.set(positionKey(pos), { label, color: 'var(--interval-root)', emphasis: 'strong' })
        continue
      }
      if (o.view === 'one') continue
      if (o.naturalOnly && !isNatural(pc)) continue

      marks.set(
        positionKey(pos),
        o.labels === 'intervals'
          ? { label, color: intervalColorVar(interval.semitones), emphasis: 'normal' }
          : { label, color: 'var(--board-note-neutral)', textColor: 'var(--board-note-neutral-ink)', emphasis: 'soft' },
      )
    }
  }
  return marks
}
