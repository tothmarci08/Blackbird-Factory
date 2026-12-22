/** Scales and modes: their tones, step patterns and positions on the neck. */
import { pitchClass } from './notes'
import { tones, type Tone } from './tones'
import { STANDARD_TUNING, positionKey, type FretPosition } from './tuning'

export type ScaleId =
  | 'major' | 'minor' | 'minorPentatonic' | 'majorPentatonic' | 'blues'
  | 'dorian' | 'phrygian' | 'lydian' | 'mixolydian' | 'locrian'
  | 'harmonicMinor' | 'melodicMinor'

export type ScaleGroup = 'start' | 'mode' | 'more'

export interface ScaleType {
  id: ScaleId
  name: string
  group: ScaleGroup
  tones: readonly Tone[]
  /** A more familiar scale on the same root that this one is best explained from. */
  parent?: ScaleId
  /** For the major scale and its modes: how many half steps above the major scale's root it starts. */
  modeOffset?: number
}

const scale = (id: ScaleId, name: string, group: ScaleGroup, formula: string, parent?: ScaleId, modeOffset?: number): ScaleType => ({
  id, name, group, tones: tones(formula), parent, modeOffset,
})

export const SCALES: readonly ScaleType[] = [
  scale('major', 'Major', 'start', '1 2 3 4 5 6 7', undefined, 0),
  scale('minor', 'Natural minor', 'start', '1 2 b3 4 5 b6 b7', 'major', 9),
  scale('minorPentatonic', 'Minor pentatonic', 'start', '1 b3 4 5 b7', 'minor'),
  scale('majorPentatonic', 'Major pentatonic', 'start', '1 2 3 5 6', 'major'),
  scale('blues', 'Blues', 'start', '1 b3 4 b5 5 b7', 'minorPentatonic'),
  scale('dorian', 'Dorian', 'mode', '1 2 b3 4 5 6 b7', 'minor', 2),
  scale('phrygian', 'Phrygian', 'mode', '1 b2 b3 4 5 b6 b7', 'minor', 4),
  scale('lydian', 'Lydian', 'mode', '1 2 3 #4 5 6 7', 'major', 5),
  scale('mixolydian', 'Mixolydian', 'mode', '1 2 3 4 5 6 b7', 'major', 7),
  scale('locrian', 'Locrian', 'mode', '1 b2 b3 4 b5 b6 b7', 'minor', 11),
  scale('harmonicMinor', 'Harmonic minor', 'more', '1 2 b3 4 5 b6 7', 'minor'),
  scale('melodicMinor', 'Melodic minor', 'more', '1 2 b3 4 5 6 7', 'minor'),
]

export function isScaleId(id: unknown): id is ScaleId {
  return SCALES.some((s) => s.id === id)
}

export function scaleType(id: ScaleId): ScaleType {
  return SCALES.find((s) => s.id === id)!
}

/** The name as used in a sentence. Modes are proper names, so they keep their capital: "D Dorian". */
export function scaleWords(s: ScaleType): string {
  return s.group === 'mode' ? s.name : s.name.toLowerCase()
}

/** Frets from each note to the next, ending back on the root: 2 2 1 2 2 2 1 for major. */
export function scaleSteps(list: readonly Tone[]): number[] {
  return list.map((t, i) => (list[i + 1]?.semitones ?? 12) - t.semitones)
}

export interface ScalePosition {
  /** 1 starts on the root, 2 on the next scale note, and so on. */
  number: number
  positions: readonly FretPosition[]
  lowest: number
  highest: number
}

/**
 * The positions of a scale: patterns that cover all six strings without moving your
 * hand much. Each one starts on a different scale note on the low E string and puts
 * the same number of notes on every string: two for pentatonics, three for seven-note
 * scales. The blues scale uses the pentatonic positions with the b5 slipped in.
 */
export function scalePositions(root: number, type: ScaleType): ScalePosition[] {
  const core = type.id === 'blues' ? type.tones.filter((t) => t.label !== 'b5') : type.tones
  const perString = core.length === 5 ? 2 : 3
  const steps = core.map((t) => t.semitones)
  /** The nth note of the core scale, counting up from the root through the octaves. */
  const pitch = (n: number) => steps[n % steps.length]! + 12 * Math.floor(n / steps.length)
  const rootFret = pitchClass(root - STANDARD_TUNING[0]!.open)
  const rootMidi = STANDARD_TUNING[0]!.open + rootFret

  return core.map((_, start) => {
    const found: FretPosition[] = []
    let n = start
    for (const s of STANDARD_TUNING) {
      for (let i = 0; i < perString; i++, n++) {
        const fret = rootMidi + pitch(n) - s.open
        found.push({ string: s.index, fret })
        // The blue note sits one fret above the 4th, on the same string.
        if (type.id === 'blues' && pitchClass(pitch(n)) === 5) found.push({ string: s.index, fret: fret + 1 })
      }
    }
    const frets = found.map((p) => p.fret)
    // Use the lowest octave that fits on the neck.
    const shift = -12 * Math.floor(Math.min(...frets) / 12)
    const positions = found.map((p) => ({ ...p, fret: p.fret + shift }))
    return { number: start + 1, positions, lowest: Math.min(...frets) + shift, highest: Math.max(...frets) + shift }
  })
}

export function scalePositionKeys(p: ScalePosition): Set<string> {
  return new Set(p.positions.map(positionKey))
}
