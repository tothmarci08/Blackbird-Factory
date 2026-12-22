import type { ScaleId } from '../../music'

interface ScaleCopy {
  /** The idea in one sentence. */
  idea: string
  /** Why it sounds the way it does. */
  why: string
  /** How to use it. */
  where: string
}

export const SCALE_COPY: Record<ScaleId, ScaleCopy> = {
  major: {
    idea: 'Seven notes that sound bright and complete. Everything else is measured against this one.',
    why: 'Most steps are 2 frets, but two are only 1: from 3 to 4, and from 7 back to the root. A 1-fret step pulls hard. The 7 leans so clearly on the root that you always know where home is.',
    where: 'Melodies and chords in a major key. The numbers for intervals come from here too: a “b3” is the 3rd of this scale, one fret lower.',
  },
  minor: {
    idea: 'The darker partner of the major scale, with the 3rd, 6th and 7th each one fret lower.',
    why: 'The b3 sets the dark mood, and the b6 deepens it by leaning down on the 5th. The b7 is 2 frets from the root, so the pull home is gentler than in major.',
    where: 'Melodies, riffs and chords in a minor key.',
  },
  minorPentatonic: {
    idea: 'The minor scale without its two trickiest notes. Hard to play a wrong one.',
    why: 'Leaving out the 2 and the b6 removes every 1-fret step. No two notes rub against each other, so almost any order sounds good. The larger jumps give it an open, strong sound.',
    where: 'Riffs and solos over minor chords, and over major and 7 chords for a bluesy sound.',
  },
  majorPentatonic: {
    idea: 'The major scale without its two pulling notes. Sweet and easy-going.',
    why: 'The 4 and the 7 are the notes that make the 1-fret steps in major. Without them there is no tension left, only bright notes that fit together.',
    where: 'Singable melodies and fills over major chords.',
  },
  blues: {
    idea: 'The minor pentatonic plus one gritty note between the 4 and the 5.',
    why: 'The b5 clashes on purpose. It sits one fret from both the 4 and the 5, so it sounds best when you pass through it, and rough when you stop on it.',
    where: 'Blues and rock riffs and solos. Slide or hammer through the b5 on the way to the 4 or the 5.',
  },
  dorian: {
    idea: 'Natural minor with a brighter 6th.',
    why: 'The 6 is one fret higher than in natural minor, so it no longer leans down on the 5th. The b3 keeps it dark, but the mood is hopeful more than sad.',
    where: 'Minor grooves that stay on one or two chords. Going from a minor chord to the major chord 5 frets up brings it out.',
  },
  phrygian: {
    idea: 'Natural minor with a very low 2nd, right next to the root.',
    why: 'The b2 is one fret above the root and presses down on it. That gives a dark, tense sound from the very first step.',
    where: 'Heavy riffs that move between the open string and the first fret, and flamenco-like melodies.',
  },
  lydian: {
    idea: 'The major scale with a raised 4th. Bright and weightless.',
    why: 'In major, the 4 pulls down to the 3. Raised by a fret it no longer does, and leans up to the 5 instead. The heaviest pull in the scale is gone, so it seems to float.',
    where: 'Dreamy melodies over a major or maj7 chord that lasts a while.',
  },
  mixolydian: {
    idea: 'The major scale with a lowered 7th. Bright, but relaxed.',
    why: 'The 7 no longer sits right under the root, so the strong pull home is gone. The 3 keeps it major, and the b7 gives it some grit.',
    where: 'Riffs and solos over a 7 chord, and major songs that use the chord 2 frets below home.',
  },
  locrian: {
    idea: 'The only mode whose 5th is lowered. It never really settles.',
    why: 'The 5th is what makes a home note feel solid. Here it is a b5, a tritone from the root, so even the home chord is tense.',
    where: 'Rarely as a home. You meet it over half-diminished chords, and in some very dark riffs.',
  },
  harmonicMinor: {
    idea: 'Natural minor with its 7th raised, to bring back the strong pull home.',
    why: 'The 7 is one fret below the root and leans on it, as in major. That leaves a jump of 3 frets from the b6 to the 7, which gives the scale its dramatic sound.',
    where: 'Over the V chord in a minor key. Raising the 7th is exactly what turns that chord from minor to major.',
  },
  melodicMinor: {
    idea: 'A minor 3rd at the bottom, and the top of a major scale.',
    why: 'Harmonic minor has a big jump between b6 and 7. Raising the 6th as well smooths it out, while the 7 still pulls home. Only the b3 separates it from major.',
    where: 'Smooth melodies that climb up to the root in a minor key.',
  },
}
