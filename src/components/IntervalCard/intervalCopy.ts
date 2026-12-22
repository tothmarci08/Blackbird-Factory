/**
 * Why each interval sounds the way it does, by half steps. {low} and {high} are the two
 * notes, {wobble} is the difference between their speeds in hertz.
 */
export const INTERVAL_SOUND: Record<number, string> = {
  1: 'The two speeds are almost the same, so the notes keep drifting in and out of step, about {wobble} times a second. You hear a harsh rub. Your ear wants it to stop, and moving one of the notes by a single fret stops it. That is why a 1-fret step is the strongest pull in music.',
  2: 'The notes are still close enough to rub a little, about {wobble} drifts a second, but it’s mild. One after the other, this is the normal walking step of a melody.',
  3: 'The waves meet fairly often, so it blends, but the pattern is longer than for a major 3rd. {high} is also not one of the notes that ring along softly inside {low}. We hear it as darker. Part of that is the physics, and part is habit, because we grew up hearing it in sad music.',
  4: 'The waves meet often. And {high} already rings along softly inside {low}: a string also swings in fifths, 5 times as fast, and that is {high}, two octaves up. So this note feels like it belongs, and we hear it as bright and open.',
  5: 'A very clean blend, almost as clean as a 5th. It is a 5th turned upside down: from {high} up to the next {low} is 7 frets. But {high} doesn’t ring along inside {low}, so over a chord on {low} it sounds like it’s waiting to move.',
  6: 'This is exactly half an octave. The speeds are 1.41 to 1, and no small whole numbers fit that. With no pattern to hold on to, your ear hears unrest. It has its own name, the tritone, and it is what makes chords want to move.',
  7: 'After the octave, this is the cleanest blend there is. The waves meet at every 2nd swing of {low}, and {high} is also the first new note that rings along inside {low}, at 3 times its speed. The two almost melt into one, which makes {low} sound bigger without adding a mood.',
  8: 'The waves meet only at every 5th swing, so it blends but feels a bit uneasy. It is a major 3rd turned upside down: from {high} up to the next {low} is 4 frets. Next to a 5th, which is one fret lower, it leans down.',
  9: 'A warm, clean blend. The waves meet at every 3rd swing. It is a minor 3rd turned upside down: from {high} up to the next {low} is 3 frets.',
  10: 'The waves rarely meet, so there is some edge, but the notes are far enough apart not to grind. {high} sits 2 frets below the next {low}, which gives it a loose pull upwards.',
  11: '{high} is one fret below the next {low}, so it rubs against {low}’s own octave. Because the notes are far apart it glows more than it grinds. In a melody, that one missing fret makes it want to rise to {low}.',
  14: 'It is a 2nd with an octave in between. The distance takes the rub away. It is also what you get by going up a 5th twice (1.5 × 1.5 = 2.25), so it’s closely related to {low}.',
}

/** The sound of each interval in one sentence, by half steps. */
export const INTERVAL_SHORT: Record<number, string> = {
  1: 'A harsh rub, right next door.',
  2: 'A mild rub. The normal step of a melody.',
  3: 'Blends, with a dark colour.',
  4: 'Blends, with a bright colour.',
  5: 'Very clean, but it likes to move on.',
  6: 'The most restless one.',
  7: 'The cleanest. Strong and neutral.',
  8: 'Blends, a bit uneasy.',
  9: 'Warm and clean.',
  10: 'A little edge, relaxed.',
  11: 'Tense but glowing. Wants to rise.',
  14: 'Open and shiny.',
}
