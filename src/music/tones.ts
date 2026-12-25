/**
 * Tones: one note of a chord or scale, described by its distance from the root.
 *
 * An Interval (intervals.ts) only knows the number of half steps. A Tone also knows
 * which step of the scale it stands for, so the same fret can be a "b5" in one chord
 * and a "#4" in a scale. That is what decides its name, colour and spelling.
 */
import { INTERVALS, type IntervalColor } from './intervals'
import { pitchClass } from './notes'

export interface Tone {
  /** Half steps above the root. Can be more than 12, for example 14 for a 9. */
  semitones: number
  /** "1", "b3", "5", "bb7", "9" ... */
  label: string
}

const LABEL_BY_SEMITONES = INTERVALS.map((i) => i.short)

/** Half steps of the natural (major scale) version of each step, 1 to 7. */
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11] as const

/** The step a label stands for, without its sharps or flats: "b3" is 3, "9" is 9. */
export function toneDegree(label: string): number {
  return Number(label.replace(/[b#]/g, ''))
}

/** Half steps above the root for a label: "b3" is 3, "#5" is 8, "9" is 14. */
export function labelSemitones(label: string): number {
  const degree = toneDegree(label)
  const flats = label.split('b').length - 1
  const sharps = label.split('#').length - 1
  return MAJOR_STEPS[(degree - 1) % 7]! + 12 * Math.floor((degree - 1) / 7) - flats + sharps
}

/** Turns "1 b3 5" into a list of tones. */
export function tones(formula: string): Tone[] {
  return formula.split(' ').map((label) => ({ label, semitones: labelSemitones(label) }))
}

const SPECIAL_NAMES: Record<string, string> = {
  '#4': 'augmented 4th',
  b5: 'diminished 5th',
  '#5': 'augmented 5th',
  bb7: 'diminished 7th',
  '9': 'major 9th',
}

/** Full interval name of a tone: "minor 3rd", "augmented 5th" ... */
export function toneName(label: string): string {
  return SPECIAL_NAMES[label] ?? INTERVALS[pitchClass(labelSemitones(label))]!.name
}

/** Labels the app can explain on their own: every interval, plus its other names such as #4 and bb7. */
export function isIntervalLabel(label: string): boolean {
  return label !== '1' && (Object.hasOwn(SPECIAL_NAMES, label) || INTERVALS.some((i) => i.short === label))
}

const COLOR_BY_DEGREE: readonly IntervalColor[] = ['root', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh']

/** Colour family of a tone. Follows the step it stands for, with altered 4ths and 5ths in purple. */
export function toneColor(label: string): IntervalColor {
  if (label === 'b5' || label === '#4' || label === '#5') return 'flat5'
  return COLOR_BY_DEGREE[(toneDegree(label) - 1) % 7]!
}

/** The CSS custom property for a tone's colour. */
export function toneColorVar(label: string): string {
  return `var(--interval-${toneColor(label)})`
}

/** Name of the gap between two neighbouring notes: 3 half steps is a "minor 3rd". */
export function gapName(semitones: number): string {
  if (semitones === 12) return 'octave'
  return INTERVALS[pitchClass(semitones)]!.name
}

/** The plain interval label for a number of half steps ("b3" for 3). */
export function plainLabel(semitones: number): string {
  return LABEL_BY_SEMITONES[pitchClass(semitones)]!
}

/** "1 fret", "4 frets". */
export function fretCount(n: number): string {
  return `${n} ${n === 1 ? 'fret' : 'frets'}`
}

/** What changes between two chords or scales on the same root, in half steps above that root. */
export interface ToneDiff {
  moved: { from: Tone; to: Tone }[]
  added: Tone[]
  removed: Tone[]
}

/** Compares two sets of tones on the same root: which notes move, which are new, which are gone. */
export function diffTones(from: readonly Tone[], to: readonly Tone[]): ToneDiff {
  const has = (list: readonly Tone[], t: Tone) => list.some((x) => pitchClass(x.semitones) === pitchClass(t.semitones))
  const gone = from.filter((t) => !has(to, t))
  const fresh = to.filter((t) => !has(from, t))
  const pairs = Math.min(gone.length, fresh.length)
  return {
    moved: gone.slice(0, pairs).map((t, i) => ({ from: t, to: fresh[i]! })),
    added: fresh.slice(pairs),
    removed: gone.slice(pairs),
  }
}
