/** Keys: the chords that belong to a scale, the circle of fifths, and progressions. */
import { chordType, findChordType, type ChordId, type ChordType } from './chords'
import { pitchClass, type Accidental, type PitchClass } from './notes'
import { scaleType, type ScaleType } from './scales'
import { spell, spellTones, type SpelledTone } from './spelling'
import { plainLabel } from './tones'

export type KeyMode = 'major' | 'minor'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const

export interface DiatonicChord {
  /** Position in the scale, 0 to 6. */
  degree: number
  /** "ii", "V7", "vii°" ... Small letters mean a minor 3rd, capitals a major 3rd. */
  numeral: string
  /** Name as written in a song: "Dm", "G7" ... */
  symbol: string
  root: PitchClass
  /** The chord type, or undefined for the few chords the app has no page for. */
  type?: ChordType
  /** The chord's notes, spelled as they are in the scale. */
  tones: readonly SpelledTone[]
}

/** 7th chords that only appear in harmonic and melodic minor. */
const RARE_SEVENTHS: Record<string, string> = { '0,3,7,11': 'm(maj7)', '0,4,8,11': 'maj7#5' }

/**
 * Builds a chord on every note of a seven-note scale by taking every other note.
 * Returns an empty list for scales with five or six notes, where that doesn't work.
 */
export function diatonicChords(root: number, type: ScaleType, size: 3 | 4, preference: Accidental = 'sharp'): DiatonicChord[] {
  if (type.tones.length !== 7) return []
  const scale = spell(root, type.tones, preference)
  return scale.map((first, degree) => {
    const picked = Array.from({ length: size }, (_, i) => scale[(degree + i * 2) % 7]!)
    const semitones = picked.map((t) => pitchClass(t.pc - first.pc))
    const chord = findChordType(semitones)
    const tones = picked.map((t, i) => ({
      ...t,
      semitones: semitones[i]!,
      label: chord?.tones[i]!.label ?? (semitones[i] === 8 ? '#5' : plainLabel(semitones[i]!)),
    }))
    return {
      degree,
      numeral: numeralFor(degree, semitones),
      symbol: first.name + (chord?.symbol ?? RARE_SEVENTHS[semitones.join()] ?? ''),
      root: first.pc,
      type: chord,
      tones,
    }
  })
}

function numeralFor(degree: number, semitones: readonly number[]): string {
  const [, third, fifth, seventh] = semitones
  const base = third === 3 ? ROMAN[degree]!.toLowerCase() : ROMAN[degree]!
  if (seventh === undefined) return base + (fifth === 6 ? '°' : fifth === 8 ? '+' : '')
  const suffix = fifth === 6 ? (seventh === 9 ? '°7' : 'ø7') : seventh === 11 ? 'maj7' : '7'
  return base + (fifth === 8 ? '+' : '') + suffix
}

/** The 12 major keys, clockwise from C. Each is a 5th (7 half steps) above the one before. */
export const CIRCLE: readonly PitchClass[] = Array.from({ length: 12 }, (_, i) => pitchClass(i * 7))

export interface Key {
  root: PitchClass
  mode: KeyMode
  /** "A minor". */
  name: string
  /** "Am", "C". */
  short: string
  scale: readonly SpelledTone[]
  /** The notes with a sharp or flat. */
  accidentals: readonly string[]
}

export function keyOf(root: number, mode: KeyMode, preference: Accidental = 'sharp'): Key {
  const scale = spell(root, scaleType(mode).tones, preference)
  const rootName = scale[0]!.name
  return {
    root: pitchClass(root),
    mode,
    name: `${rootName} ${mode}`,
    short: rootName + (mode === 'minor' ? 'm' : ''),
    scale,
    accidentals: scale.map((t) => t.name).filter((n) => n.length > 1),
  }
}

/** The key with the same notes: A minor for C major, and back. */
export function relativeKey(root: number, mode: KeyMode, preference: Accidental = 'sharp'): Key {
  return mode === 'major' ? keyOf(root + 9, 'minor', preference) : keyOf(root + 3, 'major', preference)
}

/** Where a key sits on the circle, 0 (top) to 11. Relative keys share a place. */
export function circleIndex(root: number, mode: KeyMode): number {
  return CIRCLE.indexOf(pitchClass(mode === 'major' ? root : root + 3))
}

/** Every major key a chord belongs to, with its numeral there. */
export function keysWithChord(root: number, id: ChordId, preference: Accidental = 'sharp'): { key: Key; numeral: string }[] {
  const size = chordType(id).tones.length === 4 ? 4 : 3
  return CIRCLE.flatMap((keyRoot) =>
    diatonicChords(keyRoot, scaleType('major'), size, preference)
      .filter((c) => c.root === pitchClass(root) && c.type?.id === id)
      .map((c) => ({ key: keyOf(keyRoot, 'major', preference), numeral: c.numeral, degree: c.degree })),
  )
    .sort((a, b) => a.degree - b.degree)
    .map(({ key, numeral }) => ({ key, numeral }))
}

/** One chord of a progression, worked out in a real key. */
export interface ProgressionChord {
  numeral: string
  degree: number
  symbol: string
  root: PitchClass
  type: ChordType
  tones: readonly SpelledTone[]
}

const NUMERAL = /^([IV]+|[iv]+)(maj7|7|°7|ø7|°)?$/

/** Reads a numeral like "vi", "V7" or "ii°" in a key. The numeral itself decides major or minor. */
export function chordFromNumeral(numeral: string, key: Key): ProgressionChord {
  const match = NUMERAL.exec(numeral)
  const degree = match ? ROMAN.indexOf(match[1]!.toUpperCase() as (typeof ROMAN)[number]) : -1
  if (!match || degree < 0) throw new Error(`Can't read the numeral "${numeral}"`)
  const isMinor = match[1] === match[1]!.toLowerCase()
  const suffix = match[2] ?? ''
  const id: ChordId =
    suffix === '°' ? 'dim'
    : suffix === '°7' ? 'dim7'
    : suffix === 'ø7' ? 'm7b5'
    : suffix === 'maj7' ? 'maj7'
    : suffix === '7' ? (isMinor ? 'min7' : 'dom7')
    : isMinor ? 'min' : 'maj'
  const type = chordType(id)
  const root = key.scale[degree]!
  return { numeral, degree, symbol: root.name + type.symbol, root: root.pc, type, tones: spellTones(root.name, type.tones) }
}

/** Notes that differ between two lists of tones, ignoring spelling. */
export function newNotes(from: readonly SpelledTone[], to: readonly SpelledTone[]): { gone: SpelledTone[]; fresh: SpelledTone[] } {
  return {
    gone: from.filter((a) => !to.some((b) => b.pc === a.pc)),
    fresh: to.filter((b) => !from.some((a) => a.pc === b.pc)),
  }
}

