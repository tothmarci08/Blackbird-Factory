import type { ScaleId } from '../../music'

interface ScaleCopy {
  /** The idea in one sentence. */
  idea: string
  /** Why these notes, one paragraph each. {b3} stands for the note name, see fillText(). */
  why: readonly string[]
  /** How to use it. */
  where: string
}

export const SCALE_COPY: Record<ScaleId, ScaleCopy> = {
  major: {
    idea: 'Seven notes that sound bright and complete. Everything else is measured against this one.',
    why: [
      'Start one 5th below {1}, on {4}, and keep going up a 5th: {4}, {1}, {5}, {2}, {6}, {3}, {7}. Put those seven notes in order and you have {1} major. Each note is a clean 3 : 2 away from the next in that row, so all seven are related.',
      'There’s a second way to see it. Take the three calmest major chords around {1}: the ones on {1}, {4} and {5}. Together they use exactly these seven notes. So every note of the scale is part of a major chord close to home.',
      'Now put them in order and look at the steps. Most are 2 frets, but {3} to {4} and {7} to {1} are only 1. Those two small steps are uneven landmarks. They tell your ear where it is in the scale, and {7} just below {1} makes it obvious where home is.',
    ],
    where: 'Melodies and chords in a major key. The numbers for intervals come from here too: a “b3” is the 3rd of this scale, one fret lower.',
  },
  minor: {
    idea: 'The darker partner of the major scale, with the 3rd, 6th and 7th each one fret lower.',
    why: [
      'It uses the same kind of row of 5ths as major, seven neighbours in a line, but {1} sits in another place in it. In major there is one note to the left of the root and five to the right. Here there are four to the left and two to the right.',
      'The notes on the left are the flat ones: {b7}, {b3} and {b6}. Compare each to major and it’s one fret lower. {b3} makes the home chord minor. {b6} is one fret above {5} and leans down on it, which sounds heavy.',
      '{b7} is 2 frets below {1}, not 1. That is why a minor melody drifts home instead of being pulled there.',
    ],
    where: 'Melodies, riffs and chords in a minor key.',
  },
  minorPentatonic: {
    idea: 'The minor scale without its two trickiest notes. Hard to play a wrong one.',
    why: [
      'This is a row of only five neighbours in 5ths: {b3}, {b7}, {4}, {1}, {5}. Because the row is so short, no two notes end up one fret apart. The 1-fret distance is the harshest rub there is, and this scale simply doesn’t have it.',
      'There’s no tritone either, the most restless distance. So nothing clashes and nothing has to resolve. You can land on any note and it sounds intentional. That’s why it’s everyone’s first scale for improvising.',
      'The price is that it has less pull. What gives it shape is your rhythm, your bends, and how often you come back to {1}.',
    ],
    where: 'Riffs and solos over minor chords, and over major and 7 chords for a bluesy sound.',
  },
  majorPentatonic: {
    idea: 'The major scale without its two pulling notes. Sweet and easy-going.',
    why: [
      'Start on {1} and go up a 5th four times: {5}, {2}, {6}, {3}. That’s the whole scale, the five closest relatives of {1}. Scales like this turn up in folk music all over the world.',
      'Compared with major, {4} and {7} are missing. Those two make the 1-fret steps in major, and the distance between them is a tritone. Without them there’s no rub and no pull, only notes that agree. The {3} keeps it bright.',
    ],
    where: 'Singable melodies and fills over major chords.',
  },
  blues: {
    idea: 'The minor pentatonic plus one gritty note between the 4 and the 5.',
    why: [
      'Five of the six notes are the minor pentatonic, where nothing clashes. The sixth, {b5}, is the opposite: 6 frets from {1}, the tritone, as far as you can get from {1} in 5ths.',
      'It sits one fret above {4} and one fret below {5}. So whichever way you leave it, you land on a calm note after a single fret. That’s the trick of the scale: a moment of real tension with a safe exit on both sides.',
      'Singers and guitarists often bend to pitches in between the frets here. The b5 is the nearest fret to that in-between sound.',
    ],
    where: 'Blues and rock riffs and solos. Slide or hammer through the b5 on the way to the 4 or the 5.',
  },
  dorian: {
    idea: 'Natural minor with a brighter 6th.',
    why: [
      'In the row of 5ths, {1} is exactly in the middle: three notes to the left, three to the right. That’s why it sounds balanced between dark and bright.',
      'The difference from natural minor is {6} instead of {b6}. {b6} leans down on {5} from one fret above. {6} is two frets away and doesn’t lean. It also makes the chord on {4} major, and that is the sound to listen for: {1} minor, then {4} major.',
    ],
    where: 'Minor grooves that stay on one or two chords. Going from a minor chord to the major chord 5 frets up brings it out.',
  },
  phrygian: {
    idea: 'Natural minor with a very low 2nd, right next to the root.',
    why: [
      '{1} is near the right end of the row of 5ths, with five notes to the left. The further left the notes lie, the darker the scale, so this is one of the darkest.',
      'The new note is {b2}, one fret above {1}. In major, the note one fret below home pulls you up. Here the pull comes from above and pushes down into {1}. That reversed pull is what makes it sound so heavy.',
    ],
    where: 'Heavy riffs that move between the open string and the first fret, and flamenco-like melodies.',
  },
  lydian: {
    idea: 'The major scale with a raised 4th. Bright and weightless.',
    why: [
      'Here {1} is at the very left of the row, and all the other notes are 5ths going up from it. The further right the notes lie, the brighter the scale, so this is the brightest of the seven modes.',
      'The {4} of major is replaced by {#4}. {4} sits one fret above {3} and presses down on it. {#4} sits one fret below {5} and lifts up. With nothing pressing down on the home chord, the music seems to hover.',
    ],
    where: 'Dreamy melodies over a major or maj7 chord that lasts a while.',
  },
  mixolydian: {
    idea: 'The major scale with a lowered 7th. Bright, but relaxed.',
    why: [
      'The row of 5ths is moved by one place compared with major: {7} drops out on the right and {b7} comes in on the left. That’s one step darker than major.',
      '{7} was the note one fret below {1}, the one that pulls you home. {b7} is two frets below, so the pull is loose. {3} is still there, so it’s still bright. Together {1}, {3}, {5} and {b7} make a dominant 7th chord, so this is the natural scale to play over one.',
    ],
    where: 'Riffs and solos over a 7 chord, and major songs that use the chord 2 frets below home.',
  },
  locrian: {
    idea: 'The only mode whose 5th is lowered. It never really settles.',
    why: [
      '{1} is at the far right of the row, and every other note lies to the left. That makes it the darkest of the seven modes.',
      'More important: {5} is missing. {5} is what makes a home note feel solid, because of its 3 : 2. Here you have {b5}, a tritone from {1}. So even the home chord is tense, and your ear keeps looking for another home.',
    ],
    where: 'Rarely as a home. You meet it over half-diminished chords, and in some very dark riffs.',
  },
  harmonicMinor: {
    idea: 'Natural minor with its 7th raised, to bring back the strong pull home.',
    why: [
      'Natural minor has a weakness: {b7} is 2 frets below {1}, so nothing pulls strongly home. Harmonic minor fixes that by raising it to {7}, one fret below. The name says why: it was done for the harmony, meaning the chords.',
      'With {7}, the chord on {5} becomes major, or a dominant 7th. That is the chord with the strongest pull to {1} minor.',
      'The row of 5ths is now broken, and you can hear the gap: from {b6} to {7} is 3 frets. In a scale of small steps, that one leap is what sounds dramatic.',
    ],
    where: 'Over the V chord in a minor key. Raising the 7th is exactly what turns that chord from minor to major.',
  },
  melodicMinor: {
    idea: 'A minor 3rd at the bottom, and the top of a major scale.',
    why: [
      'Harmonic minor has the strong {7}, but the 3-fret leap from {b6} to {7} is awkward to sing. So {b6} is raised to {6} too, and the steps are even again. The name says why: it was done for the melody.',
      'The result is major with one note changed: {b3} instead of {3}. You get a minor home with a bright top half that pulls up to {1}. Traditionally it is used going up, with natural minor on the way down.',
    ],
    where: 'Smooth melodies that climb up to the root in a minor key.',
  },
}

/** What each note does in a melody, seen from home, by its label. */
export const DEGREE_ROLES: Record<string, string> = {
  '1': 'Home. Melodies come to rest here.',
  b2: 'One fret above home. Rubs hard and wants to drop.',
  '2': 'A step above home. Easy to pass through in both directions.',
  b3: 'Makes the scale minor. Dark, but a good place to land.',
  '3': 'Makes the scale major. Bright, and a good place to land.',
  '4': 'Clean with the root, but not part of the home chord. It likes to move on.',
  '#4': 'One fret below the 5. Leans up and sounds airy.',
  b5: 'The most restless note. Pass through it, don’t stop.',
  '5': 'The second home. The cleanest blend with the root after the octave.',
  b6: 'One fret above the 5. Leans down on it, which sounds heavy.',
  '6': 'Warm and gentle, two frets above the 5.',
  b7: 'Two frets below home. A relaxed way back.',
  '7': 'One fret below home. The strongest pull upwards.',
}

/** A short melody that shows what makes the scale special. See phraseNotes() for how it is written. */
export const SCALE_PHRASES: Record<ScaleId, { notes: string; text: string }> = {
  major: {
    notes: '5, 6, 7, 1 2 3 1',
    text: 'It climbs towards home. Stop on {7} for a moment: it is one fret below {1} and sounds unfinished. Then play {1} and feel it click into place. The {3} near the end tells you home is major.',
  },
  minor: {
    notes: '5 b6 5 4 b3 2 1',
    text: 'It leans up to {b6} and sinks back to {5}. That one-fret sigh is the most typical sound of minor. Then it walks down over {b3}, which makes home dark, and settles on {1}.',
  },
  minorPentatonic: {
    notes: "1' b7 5 4 b3 1",
    text: 'Straight down through the whole scale. There are no one-fret steps, so nothing pulls or leans. Each note just hangs there. Try stopping on any of them: it always sounds like you meant it.',
  },
  majorPentatonic: {
    notes: '1 2 3 5 6 5 3 1',
    text: 'Up and back down. {3} makes it bright, and {6} is a soft top to turn around on. Notice that {7} is missing, so nothing pushes you upwards at the end. It simply comes down.',
  },
  blues: {
    notes: '5 b5 4 b3 1',
    text: 'Slide down from {5} through {b5} to {4}, one fret at a time. {b5} is short and gritty. Hold it longer and it sounds wrong, pass through it and it sounds like blues.',
  },
  dorian: {
    notes: '1 b3 4 5 6 5 4 1',
    text: 'It begins like any minor melody. Then {6} comes, where you would expect the darker {b6}, and the light changes. Play it once with {b6} and once with {6} to hear what Dorian is.',
  },
  phrygian: {
    notes: '1 b2 b3 b2 1',
    text: 'It never goes far from home, but {b2} is only one fret above it and presses down. Play it slowly on low strings and let {b2} hang before you drop to {1}.',
  },
  lydian: {
    notes: '1 3 #4 5 #4 3',
    text: 'Rise over {3} to {#4} and touch {5}. In plain major there would be a {4} here, which sinks to {3}. {#4} lifts instead. The phrase ends in the air, because that is what Lydian does best.',
  },
  mixolydian: {
    notes: '5 3 2 1 b7, 1',
    text: 'It comes down like major, then dips below home to {b7} and steps back up two frets. With {7} it would be pulled home. With {b7} it strolls home.',
  },
  locrian: {
    notes: 'b5 4 b3 b2 1',
    text: 'All the way down from {b5}. You land on {1}, but it doesn’t feel solid, because the {5} that would support it isn’t there. Feeling unsure at the end is right.',
  },
  harmonicMinor: {
    notes: "1' 7 b6 5",
    text: 'From the high {1} down one fret to {7}, then the big leap of 3 frets to {b6}, then one fret to {5}. Small, big, small. That is the whole flavour of the scale in four notes.',
  },
  melodicMinor: {
    notes: "1 2 b3 4 5 6 7 1'",
    text: 'The first half says minor, because of {b3}. The second half climbs exactly like a major scale and gets pulled into {1} by {7}. The change of mood in the middle is the point.',
  },
}

/** Where the name of each scale comes from. */
export const SCALE_NAMES: Record<ScaleId, string> = {
  major: '“Major” is Latin for “greater”. It describes the 3rd, the distance from {1} to {3}. It comes in two sizes, and this scale has the bigger one, 4 frets. It says nothing about being better or more important.',
  minor: '“Minor” is Latin for “smaller”: the 3rd, from {1} to {b3}, is the small one, 3 frets. “Natural” means that nothing was edited. Harmonic and melodic minor are versions of this scale with raised notes.',
  minorPentatonic: '“Penta” is Greek for five, “tonic” comes from “tonos”, tone. So it’s a scale of five notes. “Minor” because its 3rd is the small one, {b3}, 3 frets above {1}.',
  majorPentatonic: '“Penta” is Greek for five, “tonic” comes from “tonos”, tone. So it’s a scale of five notes. “Major” because its 3rd is the big one, {3}, 4 frets above {1}.',
  blues: 'It’s named after the music, which African Americans created in the southern United States. “The blues” already meant low spirits. The extra note {b5} is called a blue note. Singers hit it somewhere between the frets, and {b5} is the closest the frets get.',
  dorian: 'After the Dorians, one of the peoples of ancient Greece.',
  phrygian: 'After Phrygia, an ancient kingdom in what is now Turkey.',
  lydian: 'After Lydia, an ancient kingdom next to Phrygia.',
  mixolydian: 'It means “mixed Lydian”. Think of it as a cousin of Lydian, because both are major scales with one note changed.',
  locrian: 'After Locris, a region of ancient Greece. The name was attached much later than the others, because this scale was hardly ever used.',
  harmonicMinor: '“Minor” because of the small 3rd, {b3}. “Harmonic” because the 7th was raised for the harmony, which means the chords: with {7}, the chord on {5} becomes major and pulls home.',
  melodicMinor: '“Minor” because of the small 3rd, {b3}. “Melodic” because it was made for the melody: raising the 6th as well removes the 3-fret leap that is hard to sing.',
}
