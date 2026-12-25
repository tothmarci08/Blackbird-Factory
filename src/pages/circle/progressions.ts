import type { KeyMode } from '../../music'

export interface Progression {
  id: string
  name: string
  mode: KeyMode
  numerals: readonly string[]
  /** Where the name comes from, or how to say it. */
  called: string
  /** Why it works as a whole. The page adds what each single change does. */
  why: string
  /** What to listen for while playing it. */
  listen: string
}

export const PROGRESSIONS: readonly Progression[] = [
  {
    id: 'four-chord', name: 'Four-chord loop', mode: 'major', numerals: ['I', 'V', 'vi', 'IV'],
    called: 'Four chords that go round and round. It is so common in pop songs that musicians often just say “the four chords”.',
    why: 'The V pulls towards home, but you land on the vi instead: a softer, minor version of home. The IV then leads gently back to the start, so the loop never feels finished.',
    listen: 'Wait for the third chord. After the V you expect home, and the vi gives you two of the three home notes, but with another root underneath. It feels like the right door into the wrong room.',
  },
  {
    id: 'minor-start', name: 'From the vi', mode: 'major', numerals: ['vi', 'IV', 'I', 'V'],
    called: 'Named after the chord it starts on. You say “from the six”: vi is the Roman numeral for 6.',
    why: 'These are the same four chords as the four-chord loop, started in a different place. Beginning on the minor chord makes the whole thing sound more serious.',
    listen: 'Ask yourself after a few rounds which chord feels like home. Some people hear the vi, some the I. Both are right, because the loop never decides. That open question keeps it going.',
  },
  {
    id: 'three-chord', name: 'Three chords', mode: 'major', numerals: ['I', 'IV', 'V', 'I'],
    called: 'Named after the three major chords of a key, I, IV and V. Whole styles, from folk to early rock, get by with only these.',
    why: 'The plainest story there is: home, away, pull, home. Together these three chords contain every note of the key.',
    listen: 'Stop on the V and don’t play the last chord. That itch is what a key does to your ear. Then play the I and hear it go away.',
  },
  {
    id: 'ballad', name: 'Old ballad', mode: 'major', numerals: ['I', 'vi', 'IV', 'V'],
    called: 'This order was in countless slow songs, or ballads, of the 1950s and 60s. You may also see it called the “50s progression”.',
    why: 'I to vi changes only one note, and so does vi to IV. The mood shifts in small steps until the V pulls you back.',
    listen: 'Only one note changes in each of the first two steps, so follow that one note with your ear. From the IV to the V all three notes move at once, and it sounds like a turn.',
  },
  {
    id: 'two-five-one', name: 'ii–V–I', mode: 'major', numerals: ['ii7', 'V7', 'Imaj7', 'Imaj7'],
    called: 'You say “two five one”. The name is just the numerals in the order you play them.',
    why: 'Each root is a 5th above the next, so you walk anticlockwise around the circle until you’re home. Every chord pulls to the one after it.',
    listen: 'Listen for the 3rd and the 7th of each chord. The 7th of one chord falls one fret and becomes the 3rd of the next. That thin line of falling notes is what makes it sound so smooth.',
  },
  {
    id: 'blues', name: '12-bar blues', mode: 'major',
    numerals: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    called: 'It lasts 12 bars and then starts again. A bar is a small stretch of music, usually four beats: count to four and one bar has gone by. Each box at the top of the page is one bar.',
    why: 'The I, IV and V again, but each with a b7. On the I and the IV, that note comes from outside the key, and the tension becomes part of the sound. The last V7 sends you back to bar 1.',
    listen: 'Count the bars. Four bars on the I let you settle, the IV in bar 5 lifts you, and the V in bar 9 is the highest point. Most lyrics follow that shape: say it, say it again, answer it.',
  },
  {
    id: 'minor-loop', name: 'Minor loop', mode: 'minor', numerals: ['i', 'VI', 'III', 'VII'],
    called: 'A loop is something that goes round without an ending. This one starts from the minor home chord.',
    why: 'One minor chord followed by three major ones. The VII is two frets below home and steps back up to it, which is a softer way home than a V.',
    listen: 'Three of the four chords are major, but the loop still sounds dark or longing. That shows again that home decides the mood, not the number of major chords.',
  },
  {
    id: 'minor-three', name: 'Minor three chords', mode: 'minor', numerals: ['i', 'iv', 'v', 'i'],
    called: 'The same three steps as the major three-chord song, 1, 4 and 5, but built from the minor scale. That’s why the numerals are small.',
    why: 'Home, away, back, home, all with minor chords. The v has no note right below the root, so it pulls less than a major V would.',
    listen: 'Now play the v as a major chord instead, and go back to the i. One finger changes, and the way home is suddenly much stronger. That is the difference between natural and harmonic minor.',
  },
  {
    id: 'descending', name: 'Walking down', mode: 'minor', numerals: ['i', 'VII', 'VI', 'V'],
    called: 'The lowest notes walk down the scale step by step. It’s also known as the Andalusian cadence, after Andalusia in Spain, because flamenco uses it all the time. A cadence is a way of ending a phrase.',
    why: 'The roots step down from home. The last chord is a major V. Its 3rd comes from harmonic minor and sits one fret below the root, so it pulls you strongly back to the i.',
    listen: 'Follow the lowest note down: two frets, two frets, one fret. The last step is the smallest and lands on the V, and there you hang until the loop starts again.',
  },
  {
    id: 'minor-two-five', name: 'ii–V–i in minor', mode: 'minor', numerals: ['iiø7', 'V7', 'i7', 'i7'],
    called: 'You say “two five one in minor”. The small ø stands for half-diminished, which is what the chord on the 2nd step of a minor key is.',
    why: 'The minor version of the ii–V–I. The iiø7 is tense, the V7 is tenser, and the i lets it all go.',
    listen: 'The first two chords share two notes and both contain a tritone, so the tension is there from the beginning. Notice how calm a minor chord can sound after that.',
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
