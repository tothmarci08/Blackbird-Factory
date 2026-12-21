/**
 * Intervals: the distance from a root note to another note, counted in half steps
 * (one fret = one half step).
 */
import { pitchClass, type PitchClass } from './notes'

export interface Interval {
  /** Half steps above the root, 0 to 11. */
  semitones: PitchClass
  /** Short label shown on the fretboard: "1", "b3", "5" ... */
  short: string
  /** Full name: "minor 3rd", "perfect 5th" ... */
  name: string
}

export const INTERVALS: readonly Interval[] = [
  { semitones: 0, short: '1', name: 'root' },
  { semitones: 1, short: 'b2', name: 'minor 2nd' },
  { semitones: 2, short: '2', name: 'major 2nd' },
  { semitones: 3, short: 'b3', name: 'minor 3rd' },
  { semitones: 4, short: '3', name: 'major 3rd' },
  { semitones: 5, short: '4', name: 'perfect 4th' },
  { semitones: 6, short: 'b5', name: 'tritone' },
  { semitones: 7, short: '5', name: 'perfect 5th' },
  { semitones: 8, short: 'b6', name: 'minor 6th' },
  { semitones: 9, short: '6', name: 'major 6th' },
  { semitones: 10, short: 'b7', name: 'minor 7th' },
  { semitones: 11, short: '7', name: 'major 7th' },
]

/** The interval from `root` up to `note` (both pitch classes or MIDI numbers). */
export function intervalBetween(root: number, note: number): Interval {
  return INTERVALS[pitchClass(note - root)]!
}

/**
 * The interval colour family. Every interval keeps the same colour everywhere in the
 * app: root red, 2nd orange, 3rd blue, 4th teal, b5 purple, 5th green, 6th pink, 7th gold.
 * The CSS variables live in src/styles/tokens.css.
 */
export type IntervalColor = 'root' | 'second' | 'third' | 'fourth' | 'flat5' | 'fifth' | 'sixth' | 'seventh'

const COLOR_BY_SEMITONES: readonly IntervalColor[] = [
  'root', // 1
  'second', // b2
  'second', // 2
  'third', // b3
  'third', // 3
  'fourth', // 4
  'flat5', // b5
  'fifth', // 5
  'sixth', // b6
  'sixth', // 6
  'seventh', // b7
  'seventh', // 7
]

export function intervalColor(semitones: number): IntervalColor {
  return COLOR_BY_SEMITONES[pitchClass(semitones)]!
}

/** The CSS custom property for an interval's colour, e.g. "var(--interval-third)". */
export function intervalColorVar(semitones: number): string {
  return `var(--interval-${intervalColor(semitones)})`
}
