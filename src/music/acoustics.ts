/**
 * The physics behind the theory: hertz, frequency ratios, and why some notes blend.
 *
 * Two notes blend when their waves line up often, which happens when their speeds form
 * a simple ratio like 3:2. Frets only come close to those ratios (within about 1%),
 * because twelve equal frets have to share one octave.
 */
import { frequency, pitchClass, type Midi } from './notes'
import { spellTones, type SpelledTone } from './spelling'
import { toneDegree, toneName, tones, type Tone } from './tones'

/** Upper note : lower note, for 0 to 11 half steps. */
const RATIOS: readonly (readonly [number, number])[] = [
  [1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [16, 9], [15, 8],
]

export interface Ratio {
  upper: number
  lower: number
}

/** The simple ratio a number of half steps comes close to: 7 is 3:2, 14 is 9:4. */
export function ratioOf(semitones: number): Ratio {
  let [upper, lower] = RATIOS[pitchClass(semitones)]!
  for (let octave = Math.floor(semitones / 12); octave > 0; octave--) {
    if (lower % 2 === 0) lower /= 2
    else upper *= 2
  }
  return { upper, lower }
}

/** What the frets really multiply the speed by: 7 frets is 1.498, not exactly 1.5. */
export function fretMultiplier(semitones: number): number {
  return 2 ** (semitones / 12)
}

/** The octave used whenever a page talks about hertz: roots from C (131 Hz) up to B (247 Hz). */
export function rootMidi(root: number): Midi {
  return 48 + pitchClass(root)
}

/** Hertz of a tone above a root, in that octave. */
export function toneHertz(root: number, semitones: number): number {
  return frequency(rootMidi(root) + semitones)
}

/** "131 Hz" */
export function hertzText(hz: number): string {
  return `${Math.round(hz)} Hz`
}

/** How many waves of the lower note are drawn in a wave picture. */
export const WAVES_SHOWN = 12

/**
 * Where in the picture all waves start together again, counted in waves of the lowest note.
 * Takes the half steps of each note above the lowest one.
 */
export function meetingPoints(...semitones: number[]): number[] {
  // Each note is back in step after its own number of swings. All of them are at the first shared multiple.
  const lower = semitones.map((s) => ratioOf(s).lower).reduce(leastCommonMultiple, 1)
  return Array.from({ length: Math.floor(WAVES_SHOWN / lower) }, (_, i) => (i + 1) * lower)
}

function leastCommonMultiple(a: number, b: number): number {
  let n = Math.max(a, b)
  while (n % a || n % b) n++
  return n
}

/** How many overtones of each note are compared. Higher ones are too quiet to matter much. */
export const OVERTONES_COMPARED = 8

/** Overtones that two notes share, as multiples of each: a 5th shares the low note's 3rd with the high note's 2nd. */
export function overtoneMatches(semitones: number): { low: number; high: number }[] {
  const { upper, lower } = ratioOf(semitones)
  const matches: { low: number; high: number }[] = []
  for (let i = 1; Math.max(upper, lower) * i <= OVERTONES_COMPARED; i++) matches.push({ low: upper * i, high: lower * i })
  return matches
}

export interface Overtone {
  /** 1 is the string itself, 2 is twice as fast, and so on. */
  multiple: number
  name: string
  hertz: number
}

const OVERTONE_LABELS = ['1', '1', '5', '1', '3', '5'] as const

/** The first six notes hidden in one string: together they spell a major chord. */
export function overtones(rootName: string, root: number): Overtone[] {
  return OVERTONE_LABELS.map((label, i) => ({
    multiple: i + 1,
    name: spellTones(rootName, tones(label))[0]!.name,
    hertz: toneHertz(root, 0) * (i + 1),
  }))
}

const LETTERS = 'CDEFGAB'

/** The letters from a root up to a tone, both included: C to a 3rd is C, D, E. */
export function lettersTo(rootName: string, label: string): string[] {
  const start = LETTERS.indexOf(rootName[0]!)
  return Array.from({ length: toneDegree(label) }, (_, i) => LETTERS[(start + i) % 7]!)
}

/** Explains the second word of an interval's name: the number. */
export function explainNumber(rootName: string, label: string): string {
  const letters = lettersTo(rootName, label)
  const degree = toneDegree(label)
  if (degree === 1) return `${rootName} is the root itself.`
  if (degree === 9) return `Count letters from ${rootName} past the octave and you reach the 9th one, ${letters[8]}. It is the 2nd again, one octave higher.`
  const ordinal = degree === 2 ? '2nd' : degree === 3 ? '3rd' : `${degree}th`
  return `Count letters from ${letters[0]}: ${letters.join(', ')}. That is ${degree}, so it is a ${ordinal}.`
}

/** Explains the first word of an interval's name: minor, major, perfect, diminished or augmented. */
export function explainQuality(label: string): string {
  const degree = toneDegree(label)
  const quality = toneName(label).split(' ')[0]
  switch (label) {
    case '1': return 'No distance at all.'
    case '4': return '“Perfect” because a 4th has only one normal size, 5 frets, with no major and minor version. Medieval musicians gave this name to the smoothest intervals, the ones with the simplest ratios.'
    case '5': return '“Perfect” because a 5th has only one normal size, 7 frets, with no major and minor version. Medieval musicians gave this name to the smoothest intervals, the ones with the simplest ratios.'
    case 'b5': return 'A normal (perfect) 5th is 7 frets. This one is a fret smaller, and “diminished” means made smaller. It’s also called a tritone, because 6 frets are three whole steps, or whole tones.'
    case '#4': return 'A normal (perfect) 4th is 5 frets. This one is a fret bigger, and “augmented” means made bigger.'
    case '#5': return 'A normal (perfect) 5th is 7 frets. This one is a fret bigger, and “augmented” means made bigger.'
    case 'bb7': return 'A minor 7th is 10 frets. This one is a fret smaller again, and “diminished” means made smaller.'
    case '9': return '“Major” because it is the bigger of the two sizes: 14 frets, where a minor 9th has 13.'
  }
  const small = { 2: 1, 3: 3, 6: 8, 7: 10 }[degree]!
  const ordinal = degree === 2 ? '2nd' : degree === 3 ? '3rd' : `${degree}th`
  const sizes = `A ${ordinal} comes in two sizes: ${small} ${small === 1 ? 'fret' : 'frets'} (minor) and ${small + 1} frets (major).`
  return `${sizes} This is the ${quality === 'minor' ? 'small' : 'big'} one. The words are Latin for “smaller” and “greater”, and mean nothing more than that.`
}

/** Steps of a 5th between the root and each tone: the 5 is 1, the 2 is 2, the 4 is -1. */
export function fifthsFromRoot(label: string): number {
  const natural = { 1: 0, 5: 1, 2: 2, 6: 3, 3: 4, 7: 5, 4: -1 }[((toneDegree(label) - 1) % 7) + 1]!
  return natural - 7 * (label.split('b').length - 1) + 7 * (label.split('#').length - 1)
}

/** True when a scale's notes sit side by side in the chain of 5ths, with no gaps. */
export function isUnbrokenChain(list: readonly Tone[]): boolean {
  const places = list.map((t) => fifthsFromRoot(t.label)).sort((a, b) => a - b)
  return places.every((p, i) => i === 0 || p === places[i - 1]! + 1)
}

export interface ChordMove {
  /** Notes both chords share. */
  kept: readonly SpelledTone[]
  /** Each new note, with the old note it comes from and the distance in frets (minus is down). */
  moves: readonly { from: SpelledTone; to: SpelledTone; frets: number }[]
}

/** Frets from one note to another by the shorter way, -5 to 6. */
function shortestWay(from: SpelledTone, to: SpelledTone): number {
  return pitchClass(to.pc - from.pc + 5) - 5
}

/** Pairs every new note with an old one, using each old note once, so that the total movement is smallest. */
function pairUp(old: readonly SpelledTone[], fresh: readonly SpelledTone[], spare: readonly SpelledTone[]): ChordMove['moves'] {
  const [to, ...rest] = fresh
  if (!to) return []
  const total = (list: ChordMove['moves']) => list.reduce((sum, m) => sum + Math.abs(m.frets), 0)
  // With more new notes than old ones, the extra ones may start from any note of the old chord.
  const choices = (old.length >= fresh.length ? old : [...old, ...spare]).map((from) => [
    { from, to, frets: shortestWay(from, to) },
    ...pairUp(old.filter((t) => t !== from), rest, spare),
  ])
  return choices.reduce((best, c) => (total(c) < total(best) ? c : best))
}

/** What happens between two chords: which notes stay, and where the others go. */
export function chordMove(from: readonly SpelledTone[], to: readonly SpelledTone[]): ChordMove {
  const isIn = (list: readonly SpelledTone[], t: SpelledTone) => list.some((x) => x.pc === t.pc)
  return {
    kept: to.filter((t) => isIn(from, t)),
    moves: pairUp(from.filter((t) => !isIn(to, t)), to.filter((t) => !isIn(from, t)), from),
  }
}

export interface FifthsWalk {
  /** Steps of a 5th from the root, minus is downwards. */
  steps: number
  /** Octaves the result has to move to land in the octave above the root, minus is down. */
  octaves: number
  hertz: number
}

/** Reaches a tone from the root using only pure 5ths (times or divided by 1.5) and octaves (times or divided by 2). */
export function walkInFifths(root: number, label: string): FifthsWalk {
  const steps = fifthsFromRoot(label)
  const octaves = 0 - Math.floor(Math.log2(1.5 ** steps))
  return { steps, octaves, hertz: toneHertz(root, 0) * 1.5 ** steps * 2 ** octaves }
}
