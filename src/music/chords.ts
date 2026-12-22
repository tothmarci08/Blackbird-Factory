/** Chord types: which tones each one is made of. */
import { tones, type Tone } from './tones'

export type ChordId =
  | 'maj' | 'min' | 'dim' | 'aug' | 'sus2' | 'sus4' | 'p5'
  | 'dom7' | 'maj7' | 'min7' | 'm7b5' | 'dim7'
  | 'add9' | 'six' | 'm6' | 'dom9'

export type ChordGroup = 'triad' | 'seventh' | 'colour'

export interface ChordType {
  id: ChordId
  /** "minor 7th", as in "C minor 7th". */
  name: string
  /** Written after the root: "m7", as in "Cm7". */
  symbol: string
  group: ChordGroup
  tones: readonly Tone[]
  /** A simpler chord on the same root that this one is best explained from. */
  parent?: ChordId
}

const chord = (id: ChordId, name: string, symbol: string, group: ChordGroup, formula: string, parent?: ChordId): ChordType => ({
  id, name, symbol, group, tones: tones(formula), parent,
})

export const CHORDS: readonly ChordType[] = [
  chord('maj', 'major', '', 'triad', '1 3 5'),
  chord('min', 'minor', 'm', 'triad', '1 b3 5', 'maj'),
  chord('dim', 'diminished', 'dim', 'triad', '1 b3 b5', 'min'),
  chord('aug', 'augmented', 'aug', 'triad', '1 3 #5', 'maj'),
  chord('sus2', 'suspended 2nd', 'sus2', 'triad', '1 2 5', 'maj'),
  chord('sus4', 'suspended 4th', 'sus4', 'triad', '1 4 5', 'maj'),
  chord('p5', 'power chord', '5', 'triad', '1 5', 'maj'),
  chord('dom7', 'dominant 7th', '7', 'seventh', '1 3 5 b7', 'maj'),
  chord('maj7', 'major 7th', 'maj7', 'seventh', '1 3 5 7', 'maj'),
  chord('min7', 'minor 7th', 'm7', 'seventh', '1 b3 5 b7', 'min'),
  chord('m7b5', 'half-diminished', 'm7b5', 'seventh', '1 b3 b5 b7', 'dim'),
  chord('dim7', 'diminished 7th', 'dim7', 'seventh', '1 b3 b5 bb7', 'm7b5'),
  chord('add9', 'add 9', 'add9', 'colour', '1 3 5 9', 'maj'),
  chord('six', 'major 6th', '6', 'colour', '1 3 5 6', 'maj'),
  chord('m6', 'minor 6th', 'm6', 'colour', '1 b3 5 6', 'min'),
  chord('dom9', 'dominant 9th', '9', 'colour', '1 3 5 b7 9', 'dom7'),
]

export function isChordId(id: unknown): id is ChordId {
  return CHORDS.some((c) => c.id === id)
}

export function chordType(id: ChordId): ChordType {
  return CHORDS.find((c) => c.id === id)!
}

/** The chord type with exactly these half steps above its root, if we have one. */
export function findChordType(semitones: readonly number[]): ChordType | undefined {
  const key = semitones.join()
  return CHORDS.find((c) => c.tones.map((t) => t.semitones).join() === key)
}
