import type { KeyMode } from '../../music'

export interface Progression {
  id: string
  name: string
  mode: KeyMode
  numerals: readonly string[]
  /** Why it works as a whole. The page adds what each single change does. */
  why: string
}

export const PROGRESSIONS: readonly Progression[] = [
  {
    id: 'four-chord', name: 'Four-chord loop', mode: 'major', numerals: ['I', 'V', 'vi', 'IV'],
    why: 'The V pulls towards home, but you land on the vi instead: a softer, minor version of home. The IV then leads gently back to the start, so the loop never feels finished.',
  },
  {
    id: 'minor-start', name: 'From the vi', mode: 'major', numerals: ['vi', 'IV', 'I', 'V'],
    why: 'These are the same four chords as the four-chord loop, started in a different place. Beginning on the minor chord makes the whole thing sound more serious.',
  },
  {
    id: 'three-chord', name: 'Three chords', mode: 'major', numerals: ['I', 'IV', 'V', 'I'],
    why: 'The plainest story there is: home, away, pull, home. Together these three chords contain every note of the key.',
  },
  {
    id: 'ballad', name: 'Old ballad', mode: 'major', numerals: ['I', 'vi', 'IV', 'V'],
    why: 'I to vi changes only one note, and so does vi to IV. The mood shifts in small steps until the V pulls you back.',
  },
  {
    id: 'two-five-one', name: 'ii–V–I', mode: 'major', numerals: ['ii7', 'V7', 'Imaj7', 'Imaj7'],
    why: 'Each root is a 5th above the next, so you walk anticlockwise around the circle until you’re home. Every chord pulls to the one after it.',
  },
  {
    id: 'blues', name: '12-bar blues', mode: 'major',
    numerals: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    why: 'The I, IV and V again, but each with a b7. On the I and the IV, that note comes from outside the key, and the tension becomes part of the sound. The last V7 sends you back to bar 1.',
  },
  {
    id: 'minor-loop', name: 'Minor loop', mode: 'minor', numerals: ['i', 'VI', 'III', 'VII'],
    why: 'One minor chord followed by three major ones. The VII is two frets below home and steps back up to it, which is a softer way home than a V.',
  },
  {
    id: 'minor-three', name: 'Minor three chords', mode: 'minor', numerals: ['i', 'iv', 'v', 'i'],
    why: 'Home, away, back, home, all with minor chords. The v has no note right below the root, so it pulls less than a major V would.',
  },
  {
    id: 'descending', name: 'Walking down', mode: 'minor', numerals: ['i', 'VII', 'VI', 'V'],
    why: 'The roots step down from home. The last chord is a major V. Its 3rd comes from harmonic minor and sits one fret below the root, so it pulls you strongly back to the i.',
  },
  {
    id: 'minor-two-five', name: 'ii–V–i in minor', mode: 'minor', numerals: ['iiø7', 'V7', 'i7', 'i7'],
    why: 'The minor version of the ii–V–I. The iiø7 is tense, the V7 is tenser, and the i lets it all go.',
  },
]

/** The job of each step of a key, 0 to 6, in one or two words. */
export const CHORD_JOBS: Record<KeyMode, readonly string[]> = {
  major: ['home', 'away', 'soft home', 'away', 'pulls home', 'soft home', 'pulls home'],
  minor: ['home', 'away', 'bright home', 'away', 'leads home', 'away', 'leads home'],
}

/** The major V of a minor key pulls harder than the v that belongs to the scale. */
export function chordJob(mode: KeyMode, degree: number, numeral: string): string {
  if (mode === 'minor' && numeral.startsWith('V') && degree === 4) return 'pulls home'
  return CHORD_JOBS[mode][degree]!
}
