/**
 * Notes and pitch classes.
 *
 * A pitch class is one of the 12 notes with the octave ignored, numbered 0 to 11
 * from C. A MIDI number is a specific note in a specific octave (60 is middle C).
 */

/** One of the 12 notes, 0 = C, 1 = C#/Db, ..., 11 = B. */
export type PitchClass = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11

/** A specific note with its octave, as a MIDI note number (60 = middle C, 69 = A 440 Hz). */
export type Midi = number

/** Whether black-key notes are spelled with sharps (C#) or flats (Db). */
export type Accidental = 'sharp' | 'flat'

export const PITCH_CLASSES: readonly PitchClass[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const

/** Wraps any whole number of semitones into a pitch class (works for negatives too). */
export function pitchClass(semitones: number): PitchClass {
  return (((semitones % 12) + 12) % 12) as PitchClass
}

/** The note name of a pitch class, e.g. noteName(1, 'flat') is "Db". */
export function noteName(pc: number, accidental: Accidental = 'sharp'): string {
  const names = accidental === 'flat' ? FLAT_NAMES : SHARP_NAMES
  return names[pitchClass(pc)]!
}

/** Both spellings for a black-key note ("C#/Db"), or the plain name for a natural note. */
export function noteNameBoth(pc: number): string {
  const p = pitchClass(pc)
  return isNatural(p) ? SHARP_NAMES[p]! : `${SHARP_NAMES[p]}/${FLAT_NAMES[p]}`
}

/** True for the seven natural notes (the white keys): C D E F G A B. */
export function isNatural(pc: number): boolean {
  return !SHARP_NAMES[pitchClass(pc)]!.includes('#')
}

/** Frequency in hertz of a MIDI note, using A4 = 440 Hz equal temperament. */
export function frequency(midi: Midi): number {
  return 440 * 2 ** ((midi - 69) / 12)
}
