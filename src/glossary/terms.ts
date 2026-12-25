/**
 * Every music word the app uses: what it means, and why it is called that.
 *
 * Words in the explanations are linked to these entries automatically (see components/Explained),
 * and the Words page lists them all. Where the history is unclear, the text says so.
 */
import type { Selection } from '../explore/selection'

export type TermGroup = 'sound' | 'guitar' | 'intervals' | 'chords' | 'scales' | 'modes' | 'keys' | 'playing'

export const TERM_GROUPS: readonly { id: TermGroup; title: string }[] = [
  { id: 'sound', title: 'Notes and sound' },
  { id: 'guitar', title: 'The guitar' },
  { id: 'intervals', title: 'Intervals' },
  { id: 'chords', title: 'Chords' },
  { id: 'scales', title: 'Scales' },
  { id: 'modes', title: 'The modes' },
  { id: 'keys', title: 'Keys and progressions' },
  { id: 'playing', title: 'Playing and songs' },
]

export interface Term {
  id: string
  group: TermGroup
  word: string
  /** What it means, in plain language. */
  means: string
  /** Where the name comes from, or what the tradition behind it is. */
  name: string
  /** How the word looks in a text, as pieces of a regular expression. Leave out for words that are only on the Words page. */
  match?: readonly string[]
  /** The page that explains it in full. */
  more?: Partial<Selection>
}

/** An ordinal that is an interval and not a place in a row: "a 5th", but not "the 5th fret". */
const ordinal = (n: string) => `${n}s?(?! (?:fret|frets|step|note|string|one|swing)\\b)`

export const TERMS: readonly Term[] = [
  // Notes and sound
  {
    id: 'hertz', group: 'sound', word: 'Hertz (Hz)', match: ['hertz'], more: { page: 'intervals' },
    means: 'How many times something swings back and forth in one second. A string at 110 Hz swings 110 times a second.',
    name: 'Named after Heinrich Hertz, a German physicist who proved in the 1880s that radio waves exist. Units are often named after scientists.',
  },
  {
    id: 'letters', group: 'sound', word: 'Note names, A to G', match: ['letters', 'note names'], more: { page: 'neck' },
    means: 'Seven letters for the seven notes of the C major scale. After G it starts again with A.',
    name: 'Notes were named after the alphabet about a thousand years ago, starting from the lowest note in use. The major scale became the standard only later, and it happened to fall on C. That’s why the “first” scale doesn’t start on A.',
  },
  {
    id: 'sharp', group: 'sound', word: 'Sharp (#)', match: ['sharps?'], more: { page: 'neck' },
    means: 'One fret higher than the letter says. C# is one fret above C.',
    name: '“Sharp” is an old word for high in pitch. The sign grew out of a square-shaped letter b that medieval scribes used for the higher of two kinds of B.',
  },
  {
    id: 'flat', group: 'sound', word: 'Flat (b)', match: ['flats', 'flat(?=”)'], more: { page: 'neck' },
    means: 'One fret lower than the letter says. Eb is one fret below E.',
    name: '“Flat” means lowered. The sign really is a small round letter b. The first note that came in two versions was B, and the lower one was written with a round b.',
  },
  {
    id: 'octave', group: 'sound', word: 'Octave', match: ['octaves?'], more: { page: 'intervals' },
    means: 'The distance to the next note with the same name: 12 frets, exactly twice as fast.',
    name: 'From Latin “octavus”, the eighth. Count the notes of a scale from C to the next C, both included, and you get eight.',
  },
  {
    id: 'ratio', group: 'sound', word: 'Ratio', match: ['ratios?'], more: { page: 'intervals' },
    means: 'How two speeds compare. 3 : 2 means one string swings 3 times while the other swings 2 times.',
    name: 'A word from maths. Musicians have used it since ancient Greece, where people noticed that strings with simple length ratios sound good together.',
  },
  {
    id: 'overtone', group: 'sound', word: 'Overtone', match: ['overtones?'], more: { page: 'intervals' },
    means: 'A quiet, higher note that rings inside every note, because a string also swings in halves, thirds, quarters and so on.',
    name: 'It’s a tone over the main tone. The word was borrowed from German “Oberton”.',
  },
  {
    id: 'harmonics', group: 'sound', word: 'Harmonics', match: ['harmonics'], more: { page: 'intervals' },
    means: 'Bell-like notes you get by touching a string lightly at certain frets. You hear one of its overtones alone.',
    name: 'Overtones at 2, 3, 4 … times the speed are also called harmonics, because they are in harmony with the main note. The playing technique took over the name.',
  },
  {
    id: 'pitch', group: 'sound', word: 'Pitch', match: ['pitch(?:es)?'],
    means: 'How high or low a note sounds. More swings per second mean a higher pitch.',
    name: 'An old English word for a height or a point that something is set at, as in the pitch of a roof.',
  },

  // The guitar
  {
    id: 'fret', group: 'guitar', word: 'Fret', more: { page: 'neck' },
    means: 'The metal strips across the neck, and also the spaces between them. “Fret 3” means: press just behind the third strip.',
    name: 'It’s not certain where the word comes from. It was already used for the gut strings tied around the necks of lutes.',
  },
  {
    id: 'nut', group: 'guitar', word: 'Nut', match: ['nut'], more: { page: 'neck' },
    means: 'The strip with grooves at the top of the neck where the open strings begin. It acts like fret 0.',
    name: 'It has nothing to do with nuts and bolts. The word may come from German “Nut”, a groove, but that isn’t certain.',
  },
  {
    id: 'bridge', group: 'guitar', word: 'Bridge', match: ['bridge'],
    means: 'The part on the body that holds the other end of the strings.',
    name: 'Like a real bridge, it carries the strings across a gap and passes their swinging on to the body.',
  },
  {
    id: 'openString', group: 'guitar', word: 'Open string', match: ['open strings?', 'open chords?'], more: { page: 'neck' },
    means: 'A string you play without pressing a fret. An open chord uses at least one of them.',
    name: '“Open” because no finger closes it off, like an open pipe. Numbers write it as 0, chord boxes as a small circle.',
  },
  {
    id: 'tuning', group: 'guitar', word: 'Standard tuning', more: { page: 'neck' },
    means: 'The strings tuned to E, A, D, G, B, E, from thick to thin.',
    name: '“Standard” because almost everybody uses it, so shapes and songs can be shared. Other tunings exist and have their own names.',
  },
  {
    id: 'barre', group: 'guitar', word: 'Barre', match: ['barre(?: chords?)?'], more: { page: 'chords' },
    means: 'One finger laid flat across several strings. It replaces the nut, so an open shape can be used anywhere on the neck.',
    name: 'From French “barré”, barred. The finger is a bar across the strings.',
  },
  {
    id: 'shape', group: 'guitar', word: 'C, A, G, E and D shape', match: ['[CAGED] shapes?', 'chord shapes?'], more: { page: 'chords' },
    means: 'A way to hold a chord, named after the open chord it looks like. An F chord in “E shape” is an open E chord moved up one fret.',
    name: 'Only five open major chords are easy to hold: C, A, G, E and D. Nearly all others are one of these moved up. The five letters spell a word, so teachers call this the CAGED system.',
  },
  {
    id: 'position', group: 'guitar', word: 'Position', match: ['positions?(?= (?:1|2|\\d|at|cuts?|without|is|are))'], more: { page: 'scales' },
    means: 'A part of the neck that your hand can cover while staying more or less in one place.',
    name: 'It’s simply where your hand is positioned. This app counts them from the root: position 1 starts on the root. Some books number them after the fret of the index finger instead.',
  },

  // Intervals
  {
    id: 'interval', group: 'intervals', word: 'Interval', match: ['intervals?'], more: { page: 'intervals' },
    means: 'The distance between two notes. You can count it in frets, or hear it as a ratio of speeds.',
    name: 'From Latin “intervallum”, the space between two walls.',
  },
  {
    id: 'halfStep', group: 'intervals', word: 'Half step and whole step', match: ['half steps?', 'whole steps?'], more: { page: 'neck' },
    means: 'One fret is a half step, two frets are a whole step.',
    name: 'Most steps in a major scale are 2 frets, so that size was called whole. The two smaller ones are half of it. In other books you’ll see “semitone” and “tone” for the same things.',
  },
  {
    id: 'numbers', group: 'intervals', word: '2nd, 3rd, 4th, 5th …', more: { page: 'scales', scale: 'major' },
    means: 'The number counts the notes of the scale from one note to the other. C to E is a 3rd: C, D, E.',
    name: 'Both ends are counted. That’s why a 3rd is only two steps away, and why two 3rds make a 5th and not a 6th. It’s an old habit from times when people counted without a zero.',
  },
  {
    id: 'second', group: 'intervals', word: '2nd', match: [`(?:(?:major|minor) )?${ordinal('2nd')}`], more: { page: 'intervals', interval: '2' },
    means: 'The distance to the next letter: 1 fret (minor) or 2 frets (major).',
    name: 'Two letters are counted, with both ends included: C, D. “Minor” and “major” only mean the smaller and the bigger size.',
  },
  {
    id: 'third', group: 'intervals', word: '3rd', match: [`(?:(?:major|minor) )?${ordinal('3rd')}`], more: { page: 'intervals', interval: '3' },
    means: 'The distance that decides the mood of a chord: 3 frets is a minor 3rd, 4 frets a major 3rd.',
    name: 'Three letters are counted, with both ends included: C, D, E. “Minor” and “major” only mean the smaller and the bigger size.',
  },
  {
    id: 'fourth', group: 'intervals', word: '4th', match: [`(?:(?:perfect|augmented) )?${ordinal('4th')}`], more: { page: 'intervals', interval: '4' },
    means: '5 frets, about 4/3 as fast. It’s also the distance between most neighbouring strings.',
    name: 'Four letters are counted, with both ends included: C, D, E, F.',
  },
  {
    id: 'fifth', group: 'intervals', word: '5th', match: [`(?:(?:perfect|diminished|augmented) )?${ordinal('5th')}`], more: { page: 'intervals', interval: '5' },
    means: '7 frets, about 1.5 times as fast. After the octave it’s the smoothest blend of two notes.',
    name: 'Five letters are counted, with both ends included: C, D, E, F, G.',
  },
  {
    id: 'sixth', group: 'intervals', word: '6th', match: [`(?:(?:major|minor) )?${ordinal('6th')}`], more: { page: 'intervals', interval: '6' },
    means: 'A wide, soft distance: 8 frets (minor) or 9 frets (major).',
    name: 'Six letters are counted, with both ends included: C, D, E, F, G, A.',
  },
  {
    id: 'seventh', group: 'intervals', word: '7th', match: [`(?:(?:major|minor|diminished) )?${ordinal('7th')}`, 'sevenths'], more: { page: 'intervals', interval: 'b7' },
    means: 'Just below the octave: 10 frets (minor, written b7) or 11 frets (major, written 7).',
    name: 'Seven letters are counted, with both ends included: C, D, E, F, G, A, B.',
  },
  {
    id: 'majorMinor', group: 'intervals', word: 'Major and minor', match: ['major', 'minor'], more: { page: 'chords', chord: 'min' },
    means: 'Of an interval: the bigger and the smaller size. Of a chord, scale or key: whether its 3rd is the big one (4 frets) or the small one (3 frets).',
    name: 'Latin for “greater” and “smaller”. So the names describe a size, not a mood. Chords and scales got them from their 3rd.',
  },
  {
    id: 'perfect', group: 'intervals', word: 'Perfect', match: ['perfect(?= )'], more: { page: 'intervals', interval: '5' },
    means: 'Used for the 4th, the 5th and the octave. They have one normal size, not a major and a minor one.',
    name: 'Medieval musicians called the smoothest intervals perfect, because their ratios are the simplest: 2 : 1, 3 : 2 and 4 : 3. The 3rds and 6ths were “imperfect”.',
  },
  {
    id: 'diminished', group: 'intervals', word: 'Diminished', match: ['diminished'], more: { page: 'chords', chord: 'dim' },
    means: 'One fret smaller than the perfect or the minor size. A diminished chord has a diminished 5th.',
    name: 'The everyday word for “made smaller”.',
  },
  {
    id: 'augmented', group: 'intervals', word: 'Augmented', match: ['augmented'], more: { page: 'chords', chord: 'aug' },
    means: 'One fret bigger than the perfect or the major size. An augmented chord has an augmented 5th.',
    name: 'The everyday word for “made bigger”.',
  },
  {
    id: 'tritone', group: 'intervals', word: 'Tritone', match: ['tritones?'], more: { page: 'intervals', interval: 'b5' },
    means: '6 frets, exactly half an octave. The most restless distance, because no simple ratio is near it.',
    name: '“Tri” means three, and a “tone” is a whole step. Three whole steps are 6 frets.',
  },

  // Chords
  {
    id: 'chord', group: 'chords', word: 'Chord', more: { page: 'chords' },
    means: 'Three or more different notes sounding together.',
    name: 'Short for “accord”, agreement. The h came in later, because people mixed it up with the Latin word for a string.',
  },
  {
    id: 'root', group: 'chords', word: 'Root', match: ['roots?'], more: { page: 'chords' },
    means: 'The note a chord or scale is built on and named after. Always red in this app, always number 1.',
    name: 'The rest grows out of it, like a plant from its root.',
  },
  {
    id: 'flatThree', group: 'chords', word: 'b3, #4, b7 …', more: { page: 'scales', scale: 'major' },
    means: 'A note of the major scale, moved. b3 is the 3rd note, one fret lower. #4 is the 4th note, one fret higher.',
    name: 'The signs for flat and sharp are put in front of the number, so they aren’t mistaken for a note name like Eb. You say “flat three”.',
  },
  {
    id: 'triad', group: 'chords', word: 'Triad', match: ['triads?'], more: { page: 'chords' },
    means: 'A chord of three notes stacked in 3rds: major, minor, diminished or augmented.',
    name: '“Tri” means three.',
  },
  {
    id: 'sus', group: 'chords', word: 'Suspended (sus)', match: ['suspended(?: (?:2nd|4th))?', 'sus[24]?'], more: { page: 'chords', chord: 'sus4' },
    means: 'A chord whose 3rd is replaced by the note above or below it, the 4 or the 2.',
    name: 'In old choral music, one voice held its note over from the chord before while the others moved on. That note was left hanging, suspended, until it came down to the 3rd. Today you can play the chord without that preparation, but the name stayed.',
  },
  {
    id: 'power', group: 'chords', word: 'Power chord', match: ['power chords?'], more: { page: 'chords', chord: 'p5' },
    means: 'Only a root and its 5th, often with the root doubled.',
    name: 'Players named it after its effect: it stays clear and strong when the amplifier distorts. The written name is less exciting: C5, because the only other note is the 5th.',
  },
  {
    id: 'seventhChord', group: 'chords', word: '7th chord', match: ['7(?:th)? chords?', 'seventh chords?'], more: { page: 'chords', chord: 'dom7' },
    means: 'A triad with one more 3rd stacked on top: four notes, 1, 3, 5 and 7.',
    name: 'The added note is a 7th above the root. A plain “7” in a name means the smaller one, b7, because that chord was used most. The bigger one has to be written as “maj7”.',
  },
  {
    id: 'dominant', group: 'chords', word: 'Dominant', match: ['dominant(?: (?:7th|9th))?'], more: { page: 'chords', chord: 'dom7' },
    means: 'The 5th step of a key, and the chord on it. It pulls towards home. A dominant 7th is a major chord with a b7.',
    name: 'From Latin for “ruling”. After home itself, the 5th step has the most influence on where the music goes. The chord with 1, 3, 5, b7 appears by itself on exactly that step, so it took over the name.',
  },
  {
    id: 'halfDim', group: 'chords', word: 'Half-diminished', match: ['half-diminished'], more: { page: 'chords', chord: 'm7b5' },
    means: 'A diminished triad with a b7 on top.',
    name: 'In a fully diminished 7th chord both the 5th and the 7th are made smaller. Here only the 5th is, so it’s half of that. The sign is a crossed circle: ø.',
  },
  {
    id: 'ninth', group: 'chords', word: '9, 11 and 13', match: ['9ths?', '9 chords?'], more: { page: 'chords', chord: 'dom9' },
    means: 'The 2, 4 and 6 of the scale, one octave higher, stacked on top of a 7th chord.',
    name: 'You keep counting after the octave: 8 is the root again, so 9 is the 2. The high number tells you the chord goes on past the 7. “Add9” means: only add the 9, without a 7.',
  },
  {
    id: 'inversion', group: 'chords', word: 'Inversion', match: ['inversions?'], more: { page: 'chords' },
    means: 'A chord with another note than the root at the bottom. Written with a slash: C/E is C with E in the bass.',
    name: 'Inverted means turned upside down: the lowest note goes to the top.',
  },
  {
    id: 'colour', group: 'chords', word: 'Colour notes', more: { page: 'chords', chord: 'add9' },
    means: 'Notes such as the 6 and the 9 that are added to a chord. They change how it feels, but not what it does.',
    name: 'Musicians borrowed the word from painting: the drawing stays the same, only the shade changes.',
  },

  // Scales
  {
    id: 'scale', group: 'scales', word: 'Scale', match: ['scales?'], more: { page: 'scales' },
    means: 'A choice of notes within one octave, in order, with one of them as home.',
    name: 'From Italian and Latin “scala”, a ladder. The notes are its rungs.',
  },
  {
    id: 'naturalMinor', group: 'scales', word: 'Natural minor', match: ['natural minor'], more: { page: 'scales', scale: 'minor' },
    means: 'The basic minor scale: 1 2 b3 4 5 b6 b7.',
    name: '“Natural” because nothing has been changed in it. The other two, harmonic and melodic minor, are edited versions.',
  },
  {
    id: 'harmonicMinor', group: 'scales', word: 'Harmonic minor', match: ['harmonic minor'], more: { page: 'scales', scale: 'harmonicMinor' },
    means: 'Natural minor with its 7th raised by one fret.',
    name: 'The note was raised for the harmony, which means the chords. It turns the chord on the 5th step into a major one, and that pulls home much harder.',
  },
  {
    id: 'melodicMinor', group: 'scales', word: 'Melodic minor', match: ['melodic minor'], more: { page: 'scales', scale: 'melodicMinor' },
    means: 'Natural minor with its 6th and 7th both raised by one fret.',
    name: 'It was made for the melody. Harmonic minor has a leap of 3 frets that is awkward to sing, and raising the 6th as well smooths it out.',
  },
  {
    id: 'pentatonic', group: 'scales', word: 'Pentatonic', match: ['pentatonics?'], more: { page: 'scales', scale: 'minorPentatonic' },
    means: 'A scale with five notes.',
    name: 'From Greek “pente”, five, and “tonos”, tone. Think of a pentagon.',
  },
  {
    id: 'blues', group: 'scales', word: 'Blues scale, blue note', match: ['blues scales?', 'blue notes?'], more: { page: 'scales', scale: 'blues' },
    means: 'The minor pentatonic plus the b5. That extra note is a blue note.',
    name: 'Named after the music, which African Americans created in the southern United States. “The blues” already meant low spirits. Blue notes are really sung and bent between the frets, and the b5 is the nearest you get on them.',
  },

  // Modes
  {
    id: 'mode', group: 'modes', word: 'Mode', match: ['modes?(?! switch)'], more: { page: 'scales', scale: 'dorian' },
    means: 'A scale you get by using the notes of a major scale, but making another one of them home. There are seven.',
    name: 'From Latin “modus”, a manner or way. The names come from regions and peoples of ancient Greece. Medieval scholars borrowed them and got them mixed up, so today’s Dorian isn’t the scale the Greeks called Dorian. The names carry no hint about the sound.',
  },
  {
    id: 'dorian', group: 'modes', word: 'Dorian', match: ['Dorian'], more: { page: 'scales', scale: 'dorian' },
    means: 'The mode on the 2nd note of a major scale. Minor with a normal 6.',
    name: 'After the Dorians, one of the peoples of ancient Greece.',
  },
  {
    id: 'phrygian', group: 'modes', word: 'Phrygian', match: ['Phrygian'], more: { page: 'scales', scale: 'phrygian' },
    means: 'The mode on the 3rd note of a major scale. Minor with a b2.',
    name: 'After Phrygia, an ancient kingdom in what is now Turkey.',
  },
  {
    id: 'lydian', group: 'modes', word: 'Lydian', match: ['Lydian'], more: { page: 'scales', scale: 'lydian' },
    means: 'The mode on the 4th note of a major scale. Major with a #4.',
    name: 'After Lydia, an ancient kingdom next to Phrygia.',
  },
  {
    id: 'mixolydian', group: 'modes', word: 'Mixolydian', match: ['Mixolydian'], more: { page: 'scales', scale: 'mixolydian' },
    means: 'The mode on the 5th note of a major scale. Major with a b7.',
    name: 'It means “mixed Lydian”, or half Lydian.',
  },
  {
    id: 'locrian', group: 'modes', word: 'Locrian', match: ['Locrian'], more: { page: 'scales', scale: 'locrian' },
    means: 'The mode on the 7th note of a major scale. Minor with a b2 and a b5.',
    name: 'After Locris, a region of ancient Greece. The name was attached much later than the others, because this scale was hardly ever used.',
  },

  // Keys
  {
    id: 'key', group: 'keys', word: 'Key', match: ['keys?'], more: { page: 'circle' },
    means: 'The home note of a song plus the scale and chords around it. “In A minor” means A is home and the scale is minor.',
    name: 'Probably from Latin “clavis”, a key. The letters that told singers which note was meant were called that, because they unlocked the music. The keys of a piano got their name the same way.',
  },
  {
    id: 'circle', group: 'keys', word: 'Circle of fifths', match: ['circle of fifths'], more: { page: 'circle' },
    means: 'All 12 keys arranged so that each is a 5th above the one before. Neighbours share six of seven notes.',
    name: 'Each step is a 5th, and after 12 of them you are back at the start, so the row closes into a circle.',
  },
  {
    id: 'relative', group: 'keys', word: 'Relative keys', match: ['relative (?:keys?|minor|major)'], more: { page: 'circle' },
    means: 'A major and a minor key with exactly the same notes, such as C major and A minor.',
    name: 'They are relatives, like members of a family: the same notes, but different characters.',
  },
  {
    id: 'numeral', group: 'keys', word: 'Roman numerals (I, ii, V …)', match: ['(?:Roman )?numerals?'], more: { page: 'circle' },
    means: 'The step of the scale a chord is built on. Capitals are major, small letters minor.',
    name: 'Ordinary numbers were already taken: they count the notes inside a chord. So chords got Roman ones. That way 5 is a note and V is a chord.',
  },
  {
    id: 'progression', group: 'keys', word: 'Progression', match: ['progressions?'], more: { page: 'circle' },
    means: 'A series of chords, one after the other.',
    name: 'From Latin for “going forward”. The chords lead you from one to the next.',
  },
  {
    id: 'twoFiveOne', group: 'keys', word: 'ii–V–I', match: ['ii–V–[Ii]'], more: { page: 'circle' },
    means: 'The chords on the 2nd, 5th and 1st step of a key. You say “two five one”.',
    name: 'The name is just the numerals in order. It’s the most common ending in jazz, so it needed a short name.',
  },
  {
    id: 'twelveBar', group: 'keys', word: '12-bar blues', match: ['12-bar blues'], more: { page: 'circle' },
    means: 'A pattern of the chords I, IV and V that lasts 12 bars and then repeats.',
    name: 'Named after its length and the music it comes from.',
  },
  {
    id: 'borrow', group: 'keys', word: 'Borrowed chord', match: ['borrowed chords?', 'borrow chords'], more: { page: 'circle' },
    means: 'A chord from another key, usually from the minor or major key on the same home note.',
    name: 'You take it for a moment and then give it back: the song stays in its own key.',
  },
  {
    id: 'transpose', group: 'keys', word: 'Transpose', match: ['transpos(?:e|ing)'], more: { page: 'circle' },
    means: 'To move a whole song to another key, keeping all its distances.',
    name: 'From Latin for “to place across”.',
  },

  // Playing
  {
    id: 'riff', group: 'playing', word: 'Riff', match: ['riffs?'],
    means: 'A short, catchy pattern that repeats, often on the low strings.',
    name: 'Jazz musicians used the word in the first half of the 20th century. It may be short for “refrain”, but nobody knows for sure.',
  },
  {
    id: 'bar', group: 'playing', word: 'Bar', match: ['bars(?= )', 'bar(?= \\d)'],
    means: 'A small stretch of music with a fixed number of beats, usually four. Count “1, 2, 3, 4” and one bar has gone by.',
    name: 'In written music, vertical lines, or bars, separate them. Another word is “measure”.',
  },
  {
    id: 'bass', group: 'playing', word: 'Bass', match: ['bass'],
    means: 'The lowest note sounding at a moment, or the instrument that plays it.',
    name: 'From Latin “bassus”, low.',
  },
  {
    id: 'bend', group: 'playing', word: 'Bend', match: ['bends?'],
    means: 'Pushing a string sideways while it rings. It gets tighter, swings faster and the note rises.',
    name: 'It describes what you see: the string is no longer straight.',
  },
  {
    id: 'hammer', group: 'playing', word: 'Hammer-on', match: ['hammer(?:-ons?)?'],
    means: 'Sounding a higher note by tapping a finger down on a ringing string, without plucking again.',
    name: 'The finger comes down like a small hammer.',
  },
  {
    id: 'ballad', group: 'playing', word: 'Ballad', match: ['ballads?'],
    means: 'Today mostly a slow, emotional song.',
    name: 'It first meant a song to dance to, from an old word for dancing. Later it was a song that tells a story, and the slow love songs of the last century kept the name.',
  },
  {
    id: 'distortion', group: 'playing', word: 'Distortion', match: ['distortion'],
    means: 'The rough, thick sound of an amplifier or pedal pushed past its limit.',
    name: 'The shape of the wave is distorted: its tops get cut off, and that adds many new overtones.',
  },
]

export function term(id: string): Term {
  const found = TERMS.find((t) => t.id === id)
  if (!found) throw new Error(`No word "${id}" in the glossary`)
  return found
}

/** A piece of text, with the word it stands for if it is in the glossary. */
export interface TextPart {
  text: string
  term?: Term
}

const PATTERNS = TERMS.flatMap((t) => (t.match ?? []).map((source) => ({ term: t, source })))
  // Longer phrases first, so "harmonic minor" wins over "minor".
  .sort((a, b) => b.source.length - a.source.length)
const ANY = new RegExp(`(?<![\\w-])(?:${PATTERNS.map((p) => `(${anyCase(p.source)})`).join('|')})(?![\\w-])`, 'g')

/** Lets a word begin a sentence: "octave" also finds "Octave". */
function anyCase(source: string): string {
  return /^[a-z]/.test(source) ? `[${source[0]}${source[0]!.toUpperCase()}]${source.slice(1)}` : source
}

/**
 * Finds the glossary words in a text. Each word is marked only the first time: `seen` remembers
 * them, so several texts can share one memory.
 */
export function findTerms(text: string, seen: Set<string>): TextPart[] {
  const parts: TextPart[] = []
  let end = 0
  for (const match of text.matchAll(ANY)) {
    const found = PATTERNS[match.slice(1).findIndex((group) => group !== undefined)]!.term
    if (seen.has(found.id)) continue
    seen.add(found.id)
    if (match.index > end) parts.push({ text: text.slice(end, match.index) })
    parts.push({ text: match[0], term: found })
    end = match.index + match[0].length
  }
  if (end < text.length) parts.push({ text: text.slice(end) })
  return parts
}
