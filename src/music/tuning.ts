/**
 * The guitar: standard tuning, right-handed, strings numbered 0 (low E) to 5 (high e).
 */
import { pitchClass, type Midi, type PitchClass } from './notes'

export interface GuitarString {
  /** 0 = low E (thickest) ... 5 = high e (thinnest). */
  index: number
  /** MIDI note of the open string. */
  open: Midi
  /** Short label drawn next to the nut. */
  label: string
  /** Name used in sentences: "low E string". */
  name: string
}

/** Standard tuning E A D G B E, low to high. */
export const STANDARD_TUNING: readonly GuitarString[] = [
  { index: 0, open: 40, label: 'E', name: 'low E' },
  { index: 1, open: 45, label: 'A', name: 'A' },
  { index: 2, open: 50, label: 'D', name: 'D' },
  { index: 3, open: 55, label: 'G', name: 'G' },
  { index: 4, open: 59, label: 'B', name: 'B' },
  { index: 5, open: 64, label: 'e', name: 'high e' },
]

export const STRING_COUNT = STANDARD_TUNING.length

/** Neck lengths the app supports. */
export const FRET_COUNTS = [15, 22] as const
export type FretCount = (typeof FRET_COUNTS)[number]

/** Frets that carry inlay dots on most guitars (12 and 24 get a double dot). */
export const INLAY_FRETS: readonly number[] = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24]
export const DOUBLE_INLAY_FRETS: readonly number[] = [12, 24]

/** A position on the neck. Fret 0 is the open string. */
export interface FretPosition {
  string: number
  fret: number
}

/** The MIDI note sounding at a string and fret. */
export function midiAt({ string, fret }: FretPosition): Midi {
  const s = STANDARD_TUNING[string]
  if (!s) throw new RangeError(`No string ${string} in standard tuning`)
  return s.open + fret
}

/** The pitch class sounding at a string and fret. */
export function pitchClassAt(pos: FretPosition): PitchClass {
  return pitchClass(midiAt(pos))
}

/** Every position from fret 0 to `frets` where the given pitch class sounds. */
export function positionsOf(pc: number, frets: number): FretPosition[] {
  const out: FretPosition[] = []
  for (let string = 0; string < STRING_COUNT; string++) {
    for (let fret = 0; fret <= frets; fret++) {
      if (pitchClassAt({ string, fret }) === pitchClass(pc)) out.push({ string, fret })
    }
  }
  return out
}

/** Stable key for a position, handy for maps and React keys: "string-fret". */
export function positionKey({ string, fret }: FretPosition): string {
  return `${string}-${fret}`
}
