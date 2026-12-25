/**
 * Spelling: choosing between names for the same fret, such as D# and Eb.
 *
 * The rule musicians use: each step of a scale gets its own letter. The 3rd of C is
 * always some kind of E, so C minor has an Eb, never a D#.
 */
import { pitchClass, type Accidental, type PitchClass } from './notes'
import { toneDegree, type Tone } from './tones'

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
const LETTER_PITCH = [0, 2, 4, 5, 7, 9, 11] as const

export interface SpelledTone extends Tone {
  pc: PitchClass
  /** Note name, for example "Eb". */
  name: string
}

/** The pitch class of a note name: "Eb" is 3. */
export function pitchOfName(name: string): PitchClass {
  const base = LETTER_PITCH[LETTERS.indexOf(name[0] as (typeof LETTERS)[number])]!
  return pitchClass(base + (name.split('#').length - 1) - (name.slice(1).split('b').length - 1))
}

function spellStrict(rootName: string, tone: Tone): { letter: string; shift: number } {
  const letterIndex = (LETTERS.indexOf(rootName[0] as (typeof LETTERS)[number]) + toneDegree(tone.label) - 1) % 7
  const target = pitchClass(pitchOfName(rootName) + tone.semitones)
  // How far the letter must be bent to reach the note: -1 is one flat, +1 is one sharp.
  const shift = pitchClass(target - LETTER_PITCH[letterIndex]! + 6) - 6
  return { letter: LETTERS[letterIndex]!, shift }
}

/**
 * Names every tone above a root. Double sharps and flats (F##, Bbb) are correct on
 * paper but hard to read on a neck, so those get their everyday name instead (G, A).
 */
export function spellTones(rootName: string, list: readonly Tone[]): SpelledTone[] {
  return list.map((tone) => {
    const pc = pitchClass(pitchOfName(rootName) + tone.semitones)
    const { letter, shift } = spellStrict(rootName, tone)
    const name = Math.abs(shift) > 1 ? everydayName(pc, shift < 0) : letter + (shift > 0 ? '#' : shift < 0 ? 'b' : '')
    return { ...tone, pc, name }
  })
}

function everydayName(pc: PitchClass, flat: boolean): string {
  const natural = LETTER_PITCH.indexOf(pc as (typeof LETTER_PITCH)[number])
  if (natural >= 0) return LETTERS[natural]!
  return flat
    ? `${LETTERS[LETTER_PITCH.indexOf(pitchClass(pc + 1) as (typeof LETTER_PITCH)[number])]}b`
    : `${LETTERS[LETTER_PITCH.indexOf(pitchClass(pc - 1) as (typeof LETTER_PITCH)[number])]}#`
}

/**
 * The best name for a root, given what is built on it. Db major has 5 flats while C#
 * major would need 7 sharps, so it is called Db. The preference only settles ties,
 * such as F# major and Gb major with 6 each.
 */
export function rootNameFor(root: number, list: readonly Tone[], preference: Accidental = 'sharp'): string {
  const pc = pitchClass(root)
  const sharp = everydayName(pc, false)
  const flat = everydayName(pc, true)
  if (sharp === flat) return sharp
  const cost = (name: string) =>
    list.reduce((sum, tone) => {
      const bend = Math.abs(spellStrict(name, tone).shift)
      return sum + (bend > 1 ? 10 * bend : bend)
    }, 0)
  const difference = cost(sharp) - cost(flat)
  if (difference === 0) return preference === 'sharp' ? sharp : flat
  return difference < 0 ? sharp : flat
}

/** Picks the best root name and spells every tone with it. */
export function spell(root: number, list: readonly Tone[], preference: Accidental = 'sharp'): SpelledTone[] {
  return spellTones(rootNameFor(root, list, preference), list)
}
