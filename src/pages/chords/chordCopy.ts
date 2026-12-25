import type { ChordId } from '../../music'

interface ChordCopy {
  /** The idea in one sentence. */
  idea: string
  /** Why it sounds the way it does, one paragraph each. {b3} stands for the note name, see fillText(). */
  why: readonly string[]
  /** How songs use it. */
  where: string
}

export const CHORD_COPY: Record<ChordId, ChordCopy> = {
  maj: {
    idea: 'Three notes that fit together so well they sound like one bright, settled sound.',
    why: [
      'Pluck one {1} string and it doesn’t only swing at {1:hz}. It also swings in halves, thirds, quarters and so on, which adds quiet, higher notes. The one 3 times as fast is a {5}. The one 5 times as fast is a {3}. So {1} major plays out loud what a single {1} string already contains. That is the main reason it sounds like one thing and not three.',
      'You can see it in the speeds too. They fit the pattern 4 : 5 : 6. While {1} swings 4 times, {3} swings 5 times and {5} swings 6 times, and then all three start together again. That is about as short as a pattern of three notes gets, and your ear hears it as calm. So this is a chord where music can stop.',
    ],
    where: 'Everywhere. In a major key, the home chord and its two closest partners are all major chords.',
  },
  min: {
    idea: 'A major chord with its middle note lowered by one fret.',
    why: [
      '{1} and {5} are the same as in {1} major, so the chord has the same solid frame, 3 : 2. Only the middle note moved, from {3} down to {b3}. That turns the stack around: major has the big gap (4 frets) at the bottom, minor has the small one (3 frets).',
      'The speeds now fit 10 : 12 : 15. That still repeats, so the chord is stable, but the pattern is more than twice as long as major’s 4 : 5 : 6. Also, the {1} string still quietly contains a {3}, and that sits one fret from the {b3} you play. That faint rub gives the chord its shadow.',
      'Is it sad by nature? Partly. The physics makes it less plain than major. Calling that “sad” is also a habit, because we have heard it used that way all our lives.',
    ],
    where: 'As the home chord of songs in a minor key, and as the softer, sadder chords in between in a major key.',
  },
  dim: {
    idea: 'A minor chord whose 5th is lowered too, which takes away the part that made it stable.',
    why: [
      'Stack two minor 3rds, 3 + 3 frets, and you land on {b5}, 6 frets above {1}. A stable chord needs the {5} at 7 frets, where the speeds are 3 : 2. {b5} misses it by one fret, and 6 frets is the one distance that fits no simple ratio at all. The frame that holds a chord together is gone.',
      'That is why it wants to move, and you can say exactly where. Play the major chord one fret higher: {1} moves up 1 fret to its root, and {b5} moves down 1 fret to its 3rd. Two notes, each one fret from a calm place, pulling in opposite directions.',
    ],
    where: 'Mostly for a moment, on the way to another chord. It often leads to the chord one fret above its root.',
  },
  aug: {
    idea: 'A major chord with its 5th raised by one fret, so every gap is the same size.',
    why: [
      'Stack two major 3rds, 4 + 4 frets, and you reach {#5}. From there it’s another 4 frets to the next {1}. All gaps are equal, so nothing in the chord tells your ear which note is the root. {1}, {3} and {#5} augmented are all the same three notes.',
      'It also has no 3 : 2 in it, the ratio that anchors a chord to its root. Each 3rd is sweet by itself (about 5 : 4), but there’s no ground under them. That is why it seems to float.',
      'The {#5} is one fret above where the {5} would be, so your ear expects it to keep climbing. Follow it up one more fret and you have a new, stable chord.',
    ],
    where: 'As a step between two chords. Raise the 5th of a major chord, then raise it once more, and you glide to the next one.',
  },
  sus2: {
    idea: 'The 3rd is swapped for the 2nd, so the chord is neither major nor minor.',
    why: [
      'The speeds fit 8 : 9 : 12. There is a 5th from {1} to {5}, and another 5th from {5} up to the next {2}. So the chord is two of the cleanest intervals on top of each other. That is why it sounds open and clear.',
      'What’s missing is a 3rd, the note that decides between bright and dark. {2} sits below where both 3rds would be ({b3} and {3}), and leaves the question open. Your ear waits for an answer, but not urgently.',
    ],
    where: 'To make a plain major or minor chord more spacious, often moving back and forth between the two.',
  },
  sus4: {
    idea: 'The 3rd is swapped for the 4th, which wants to fall back down.',
    why: [
      'The speeds fit 6 : 8 : 9. {1} to {5} is a 5th, and {4} up to the next {1} is a 5th as well. So all the parts are clean, but they disagree: {1} is the root of one 5th and the top of the other.',
      'The tension has a clear way out. {4} is one fret above {3}, the note that already rings along inside the {1} string. Lower that one finger and everything falls into place as {1} major. “Suspended” means held up: the 3rd is hanging one fret too high.',
    ],
    where: 'Right before the major chord on the same root. Play one, then the other, and you hear a small tension let go.',
  },
  p5: {
    idea: 'Only the root and the 5th. No 3rd, so no mood of its own.',
    why: [
      'Just two notes, with speeds of 2 : 3. The waves meet at every second swing of {1}, the shortest pattern there is after the octave. They blend so well that you hear one big note more than two.',
      'With no 3rd, it says nothing about bright or dark, so it fits over both major and minor. It is also why it works with distortion. Distortion adds extra notes at the sums and differences of the speeds. With 2 : 3, they all line up with one low {1}, so the sound only gets thicker. A 3rd on the frets is slightly off its ratio, and distortion turns that into a growl.',
    ],
    where: 'In riffs and rhythm parts. The melody or bass usually tells you if the music is major or minor. The shape is easy to slide around.',
  },
  dom7: {
    idea: 'A major chord with one restless note on top. It wants to move.',
    why: [
      'The bottom three notes are a calm {1} major. Then comes {b7}. It is 6 frets above {3}, and 6 frets is the tritone, the distance that fits no simple ratio. So there’s a stable chord and a restless interval in one.',
      'That tension points to one place: the chord 5 frets up, on {4}. {3} is one fret below {4}, so it moves up into the new root. {b7} is one fret above the new chord’s 3rd, so it moves down into that. Both restless notes solve themselves with a single fret. This is the strongest “now go home” in music.',
      'In blues the chord doesn’t resolve at all. There the restlessness is the point.',
    ],
    where: 'On the 5th step of a key, just before going home. In blues, every chord can be one, and the tension becomes the flavour.',
  },
  maj7: {
    idea: 'A major chord with the note one fret below the root added on top.',
    why: [
      'The speeds fit 8 : 10 : 12 : 15, longer than plain major but still a pattern. {7} is 11 frets above {1}, one short of the octave. Right next to each other those two notes would grind. This far apart, the rub becomes a glow.',
      'What keeps it calm is that it holds two 5ths: {1} to {5}, and {3} to {7}. Both have the clean ratio 3 : 2. So the chord is two solid frames, slid into each other. It can rest, but it’s never quite as final as plain major.',
    ],
    where: 'In place of a plain major chord when you want something warmer, on the 1st or 4th step of a major key.',
  },
  min7: {
    idea: 'A minor chord with a b7 on top, which softens it.',
    why: [
      'Look at the notes in two groups. {1}, {b3} and {5} are {1} minor. {b3}, {5} and {b7} are {b3} major. You hear both at once, dark at the bottom and bright on top, and that takes the edge off the sadness.',
      'It also holds two clean 5ths, {1} to {5} and {b3} to {b7}, and no tritone. So unlike a dominant 7th, nothing in it demands to go anywhere. That’s why you can stay on it for a long time.',
    ],
    where: 'In place of a plain minor chord. On the 2nd step of a major key it is the usual way to set up the 5th.',
  },
  m7b5: {
    idea: 'A diminished chord with a b7 on top. Tense, but not as sharp.',
    why: [
      '{1} to {b5} is a tritone, so the root has no solid 5th under it, just as in a diminished chord. But the top three notes, {b3}, {b5} and {b7}, are a plain {b3} minor chord, and they hold a clean 5th between {b3} and {b7}.',
      'So it’s half tense, half stable. “Half-diminished” means exactly that: the 5th is diminished, the 7th is an ordinary minor 7th. It sounds uneasy, but it can wait a moment before moving on.',
    ],
    where: 'On the 2nd step of a minor key, leading to the 5th, and on the 7th step of a major key.',
  },
  dim7: {
    idea: 'Four notes, each 3 frets from the next. As tense as it gets.',
    why: [
      'Four notes, every gap 3 frets, and 4 × 3 = 12 brings you back to the start. Like the augmented chord it is perfectly even, so your ear finds no root.',
      'It also holds two tritones, {1} to {b5} and {b3} to {bb7}. Neither fits a simple ratio, and there’s no 5th to calm things down. Because every note can act as the root, the chord can lead to several different homes. That makes it useful for surprise turns.',
    ],
    where: 'As a short, dramatic link between two chords, often one fret below the chord it leads to.',
  },
  add9: {
    idea: 'A major chord with some sparkle: the 2nd note of the scale, an octave higher.',
    why: [
      '{9} may look like an outsider, but it’s closely related: go up a 5th from {1} to {5}, then another 5th, and you’re there. The speeds fit 4 : 5 : 6 : 9, so it slots into the simple pattern of the major chord.',
      'It has to be up high. Next to {1} or {3} it would be only 2 frets away and rub a little. An octave up it has room, so it adds shine without unrest.',
    ],
    where: 'In place of a plain major chord when it sounds too ordinary, often in fingerpicked or ringing open parts.',
  },
  six: {
    idea: 'A major chord with the 6th added, for a sweet and slightly old-fashioned sound.',
    why: [
      '{6} blends well with {1} (about 5 : 3), so nothing here is tense. The speeds fit 12 : 15 : 18 : 20. The pattern is longer than plain major’s, so it’s calm with a bit more going on.',
      'There’s a twist: {6}, {1}, {3} and {5} are also the notes of {6} minor 7th. The notes are the same, but the lowest note decides what your ear measures from. With {1} in the bass you hear something sweet, with {6} in the bass something mellow.',
    ],
    where: 'As a resting chord with more character than plain major, or moving between 5, 6 and b7 in a boogie rhythm.',
  },
  m6: {
    idea: 'A minor chord with a bright note on top. Dark, but elegant.',
    why: [
      '{1}, {b3} and {5} are a stable minor chord. But {b3} to {6} is 6 frets, the tritone. So a resting chord has a restless interval inside, and that gives it its mystery.',
      'The same four notes make {6} half-diminished. Again, the bass decides: with {1} at the bottom, the clean 5th {1} to {5} keeps it grounded.',
    ],
    where: 'As a mysterious home chord in a minor key, or as one step in a line that moves down through a minor chord.',
  },
  dom9: {
    idea: 'A dominant 7th with a 9 on top. The same pull, but smoother.',
    why: [
      'Underneath it is a dominant 7th, with the tritone between {3} and {b7} that wants to go home. {9} adds a 5th on top of the {5}, so the upper three notes {5}, {b7} and {9} form a complete {5} minor chord.',
      'So you hear a major chord with a minor chord on its shoulders. The pull is still there, but there are more smooth intervals around it, and it sounds round instead of sharp.',
    ],
    where: 'Anywhere a 7 chord works, especially in short, rhythmic strums.',
  },
}

/** What each note does for a chord, by its label. */
export const TONE_ROLES: Record<string, string> = {
  '1': 'Home. It names the chord, and every other note is measured from it.',
  '2': 'Stands in for the 3rd. It leaves the mood open and adds air.',
  b3: 'Sets the mood. At 3 frets above the root it makes the chord dark.',
  '3': 'Sets the mood. At 4 frets above the root it makes the chord bright.',
  '4': 'Stands in for the 3rd. It leans on the 3rd one fret below, and wants to fall there.',
  b5: 'One fret short of a stable 5th. This is where the tension comes from.',
  '5': 'The backbone. It makes the root stronger without changing the mood.',
  '#5': 'One fret past a stable 5th. It pushes upwards and leaves the chord floating.',
  '6': 'A sweet extra note, two frets above the 5th.',
  bb7: 'One fret below a b7. It is 3 frets under the next root, so all the gaps are equal.',
  b7: 'Two frets below the next root. It adds an edge, so the chord is less final.',
  '7': 'One fret below the next root. It adds a soft, dreamy glow.',
  '9': 'The 2nd, an octave higher. Pure colour: the chord works without it.',
}

/** How to read the chord's symbol, so the name tells you the notes. */
export const CHORD_READING: Record<ChordId, string> = {
  maj: 'A letter on its own always means a major chord. So “{1}” is short for {1} major. It is the default, and every other symbol says what is different.',
  min: 'The small “m” means minor: the 3rd is the small one. Nothing else changes compared with plain {1}. You may also see {1}min or {1}-.',
  dim: '“dim” is short for diminished, which means made smaller. It tells you about the 5th, which is one fret smaller than normal. The 3rd is small too. You may also see {1}°.',
  aug: '“aug” is short for augmented, which means made bigger. It tells you about the 5th, which is one fret bigger than normal. The 3rd stays major. You may also see {1}+.',
  sus2: '“sus” is short for suspended: the 3rd is held back. The number says what you play in its place, here the 2.',
  sus4: '“sus” is short for suspended: the 3rd is held back. The number says what you play in its place, here the 4. If you see only “sus”, it means this one.',
  p5: 'The 5 means: only the root and the 5th. Strictly speaking it’s an interval and not a chord, because a chord needs three different notes. Everybody calls it a power chord anyway.',
  dom7: 'A plain 7 always means the b7, two frets below the octave, added to a major chord. That is a little unfair, because the real 7 of the major scale is one fret higher. That one has to be written as “maj7”. “Dominant” is an old word for the 5th step of a key, where this chord lives.',
  maj7: '“maj7” means the major 7th, the real 7 of the major scale, one fret below the octave. The word “maj” belongs to the 7, not to the chord. The chord underneath is major anyway.',
  min7: 'Two facts in one symbol: “m” makes the 3rd small, and “7” adds the b7. A plain 7 always means b7, never the major 7th.',
  m7b5: 'Read it piece by piece: “m” makes the 3rd small, “7” adds the b7, “b5” lowers the 5th by one fret. The other name, half-diminished, is written {1}ø.',
  dim7: 'A diminished chord with a diminished 7th. That is a minor 7th made one fret smaller again, written bb7. On the neck it is the same fret as the 6.',
  add9: '“add” means: play the plain major chord and add this one note. The 9 is the 2 an octave higher. If it said {1}9, without “add”, there would be a b7 as well.',
  six: 'A major chord with the 6 of the major scale added. No “add” needed, 6 always means this.',
  m6: 'The “m” belongs to the chord: the 3rd is small. The 6 is the normal 6 of the major scale, not lowered.',
  dom9: 'The numbers 7, 9, 11 and 13 stack up. A 9 means: the 7 chord (with b7), plus the 9 on top. The 9 is the 2 an octave higher.',
}

/** A short progression that shows the chord doing its job, as [step of the scale, chord type]. */
export const CHORD_EXAMPLE: Record<ChordId, { chords: readonly (readonly [string, ChordId])[]; text: string }> = {
  maj: {
    chords: [['1', 'maj'], ['4', 'maj'], ['5', 'maj'], ['1', 'maj']],
    text: 'Three major chords and nothing else. The first {1} is home. {4} moves away, {5} creates a pull, and the last {1} sounds like arriving. The same chord, but you hear it differently because of the trip.',
  },
  min: {
    chords: [['1', 'min'], ['b6', 'maj'], ['b7', 'maj'], ['1', 'min']],
    text: 'Here the minor chord is home. The two major chords climb back up to it, two frets at a time. Notice that they don’t cheer it up. Home decides the mood.',
  },
  dim: {
    chords: [['1', 'dim'], ['b2', 'maj']],
    text: 'The diminished chord leans into the major chord one fret higher. Stop on the first chord for a moment and feel how unfinished it is.',
  },
  aug: {
    chords: [['1', 'maj'], ['1', 'aug'], ['4', 'maj']],
    text: 'One note climbs through all three chords: {5}, {#5}, {6}, one fret at a time. The augmented chord is the middle of that climb.',
  },
  sus2: {
    chords: [['1', 'maj'], ['1', 'sus2'], ['1', 'maj']],
    text: 'Lift the 3rd down to the 2 and put it back. The chord opens up for a moment and closes again. It decorates one chord without leaving it.',
  },
  sus4: {
    chords: [['5', 'maj'], ['1', 'sus4'], ['1', 'maj']],
    text: 'You expect {1} after {5}, but the sus4 delays it. When the 4 finally drops to the 3, the arrival feels bigger because you had to wait.',
  },
  p5: {
    chords: [['1', 'p5'], ['b7', 'p5'], ['4', 'p5'], ['1', 'p5']],
    text: 'The same two-finger shape in three places. Is it major or minor? You can’t tell, and that’s the point. A singer or a bass can decide.',
  },
  dom7: {
    chords: [['1', 'dom7'], ['4', 'maj']],
    text: 'The strongest “going home” there is. Here {4} is home and {1}7 pushes you there. Look at the two notes that move by a single fret.',
  },
  maj7: {
    chords: [['1', 'maj7'], ['4', 'maj7'], ['1', 'maj7']],
    text: 'Two soft chords swinging back and forth. There is no strong pull anywhere, so it can go on forever without feeling stuck.',
  },
  min7: {
    chords: [['1', 'min7'], ['4', 'dom7'], ['b7', 'maj7']],
    text: 'The min7 opens the trip, the 7 chord pulls, the maj7 is home. This is the ii–V–I in {b7} major. The min7 is calm enough to start from and shares two notes with the next chord.',
  },
  m7b5: {
    chords: [['1', 'm7b5'], ['4', 'dom7'], ['b7', 'min']],
    text: 'The minor version of the same trip. The home at the end is {b7} minor. The b5 of the first chord already belongs to that darker key.',
  },
  dim7: {
    chords: [['1', 'dim7'], ['b2', 'min']],
    text: 'All four notes are restless, and nearly all of them move by a step at once. Try the major chord on the same root as well. It works just as well.',
  },
  add9: {
    chords: [['1', 'add9'], ['4', 'maj'], ['1', 'add9']],
    text: 'Use it exactly where a plain {1} would be. Nothing changes in the direction of the music, only in its colour.',
  },
  six: {
    chords: [['1', 'maj'], ['1', 'six'], ['1', 'dom7'], ['4', 'maj']],
    text: 'One note climbs above a still chord: {5}, {6}, {b7}. Then it falls to {6}, which is the 3rd of {4}. The 6 chord is a step on that path.',
  },
  m6: {
    chords: [['1', 'min'], ['1', 'min7'], ['1', 'm6']],
    text: 'One note walks down on top of the same chord: {1}, {b7}, {6}. The mood keeps shifting while the chord stays where it is.',
  },
  dom9: {
    chords: [['1', 'dom9'], ['4', 'dom9'], ['1', 'dom9']],
    text: 'Two 9 chords in a groove. None of them goes home. As in blues, the tension itself is the sound, and the 9 keeps it smooth.',
  },
}

/** The glossary entries that tell where a chord's name comes from. */
export const CHORD_NAME_TERMS: Record<ChordId, readonly string[]> = {
  maj: ['majorMinor'],
  min: ['majorMinor'],
  dim: ['diminished'],
  aug: ['augmented'],
  sus2: ['sus'],
  sus4: ['sus'],
  p5: ['power'],
  dom7: ['dominant', 'seventhChord'],
  maj7: ['seventhChord'],
  min7: ['seventhChord'],
  m7b5: ['halfDim'],
  dim7: ['diminished', 'seventhChord'],
  add9: ['ninth', 'colour'],
  six: ['colour'],
  m6: ['colour'],
  dom9: ['dominant', 'ninth'],
}
