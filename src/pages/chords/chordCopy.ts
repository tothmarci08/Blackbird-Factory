import type { ChordId } from '../../music'

interface ChordCopy {
  /** The idea in one sentence. */
  idea: string
  /** Why it sounds the way it does. */
  why: string
  /** How songs use it. */
  where: string
}

export const CHORD_COPY: Record<ChordId, ChordCopy> = {
  maj: {
    idea: 'Three notes that fit together so well they sound like one bright, settled sound.',
    why: 'The 5th blends almost completely with the root, which makes the chord solid. The major 3rd sits on the wide side of the gap between them, and we hear that as bright. Nothing in the chord rubs, so it feels finished.',
    where: 'Everywhere. In a major key, the home chord and its two closest partners are all major chords.',
  },
  min: {
    idea: 'A major chord with its middle note lowered by one fret.',
    why: 'The root and 5th are the same as in the major chord, so it is just as stable. Only the 3rd has moved closer to the root, and that single fret turns bright into dark. It is still a chord you can rest on.',
    where: 'As the home chord of songs in a minor key, and as the softer, sadder chords in between in a major key.',
  },
  dim: {
    idea: 'A minor chord whose 5th is lowered too, which takes away the part that made it stable.',
    why: 'The lowered 5th is 6 frets from the root, exactly half an octave. That distance, the tritone, is the most restless one there is. Without a solid 5th, the chord sounds like it has to go somewhere.',
    where: 'Mostly for a moment, on the way to another chord. It often leads to the chord one fret above its root.',
  },
  aug: {
    idea: 'A major chord with its 5th raised by one fret, so every gap is the same size.',
    why: 'Each note is 4 frets from the next, all the way around the octave. With no odd gap out, your ear can’t tell which note is home, so the chord seems to float.',
    where: 'As a step between two chords. Raise the 5th of a major chord, then raise it once more, and you glide to the next one.',
  },
  sus2: {
    idea: 'The 3rd is swapped for the 2nd, so the chord is neither major nor minor.',
    why: 'The 3rd is the note that says bright or dark. Without it the mood stays open. The 2nd is right next to the root, which adds a gentle shimmer.',
    where: 'To make a plain major or minor chord more spacious, often moving back and forth between the two.',
  },
  sus4: {
    idea: 'The 3rd is swapped for the 4th, which wants to fall back down.',
    why: 'The 4th is only one fret above the major 3rd, and your ear expects it to drop there. “Suspended” means just that: the 3rd is held up in the air, waiting.',
    where: 'Right before the major chord on the same root. Play one, then the other, and you hear a small tension let go.',
  },
  p5: {
    idea: 'Only the root and the 5th. No 3rd, so no mood of its own.',
    why: 'These two notes blend better than any others apart from the octave. With distortion, a 3rd can turn muddy, while root and 5th stay clear and heavy.',
    where: 'In riffs and rhythm parts. The melody or bass usually tells you if the music is major or minor. The shape is easy to slide around.',
  },
  dom7: {
    idea: 'A major chord with one restless note on top. It wants to move.',
    why: 'The 3rd and the b7 are 6 frets apart: the tritone again. That tension sits inside a chord that is otherwise solid, so it pulls clearly in one direction, to the chord 5 frets above its root.',
    where: 'On the 5th step of a key, just before going home. In blues, every chord can be one, and the tension becomes the flavour.',
  },
  maj7: {
    idea: 'A major chord with the note one fret below the root added on top.',
    why: 'The 7 almost touches the root, and that close rub sounds soft instead of harsh because the notes are spread out. The chord feels at rest, but a bit dreamy.',
    where: 'In place of a plain major chord when you want something warmer, on the 1st or 4th step of a major key.',
  },
  min7: {
    idea: 'A minor chord with a b7 on top, which softens it.',
    why: 'The upper three notes form a major chord on the b3. So you hear a minor chord and a major chord at once, and the sadness gets a mellow edge.',
    where: 'In place of a plain minor chord. On the 2nd step of a major key it is the usual way to set up the 5th.',
  },
  m7b5: {
    idea: 'A diminished chord with a b7 on top. Tense, but not as sharp.',
    why: 'It has the unstable b5 of the diminished chord. The b7 is a normal minor 7th from the root, which rounds the sound off. That is why it is called half-diminished.',
    where: 'On the 2nd step of a minor key, leading to the 5th, and on the 7th step of a major key.',
  },
  dim7: {
    idea: 'Four notes, each 3 frets from the next. As tense as it gets.',
    why: 'It holds two tritones at once. All the gaps are equal, so any of its notes could be the root. Move the whole shape up 3 frets and you have the same four notes.',
    where: 'As a short, dramatic link between two chords, often one fret below the chord it leads to.',
  },
  add9: {
    idea: 'A major chord with some sparkle: the 2nd note of the scale, an octave higher.',
    why: 'The 9 is the same note as the 2, just higher. It has room there, so it adds colour and doesn’t get in the way of the 3rd. The chord still sounds bright and settled.',
    where: 'In place of a plain major chord when it sounds too ordinary, often in fingerpicked or ringing open parts.',
  },
  six: {
    idea: 'A major chord with the 6th added, for a sweet and slightly old-fashioned sound.',
    why: 'The 6 is two frets above the 5, so it sits close without clashing. The same four notes also make a minor 7th chord, 3 frets below the root. The bass note decides which one you hear.',
    where: 'As a resting chord with more character than plain major, or moving between 5, 6 and b7 in a boogie rhythm.',
  },
  m6: {
    idea: 'A minor chord with a bright note on top. Dark, but elegant.',
    why: 'The b3 and the 6 are a tritone apart, so there is some tension inside a chord that otherwise rests. The major 6th also stands out because natural minor has a b6.',
    where: 'As a mysterious home chord in a minor key, or as one step in a line that moves down through a minor chord.',
  },
  dom9: {
    idea: 'A dominant 7th with a 9 on top. The same pull, but smoother.',
    why: 'The tritone between the 3 and the b7 still pulls. The 9 adds a richer layer over it, so the chord sounds full and rounded instead of pushy.',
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
