/**
 * Fretboard layout maths, kept separate from the drawing so it can be tested.
 *
 * Real frets get narrower up the neck (each one is 2^(-1/12) of the last). Drawn
 * exactly, the high frets get too small to read, so we blend the real spacing with
 * even spacing. That keeps the "frets shrink" feel while every note stays clickable.
 */

export const VIEW_WIDTH = 1200
export const STRING_GAP = 38
/** x of the nut. Open-string notes sit to its left. */
export const NUT_X = 72
export const BOARD_END_X = 1186
export const TOP_STRING_Y = 30
export const VIEW_HEIGHT = TOP_STRING_Y + STRING_GAP * 5 + 58

/** How much of the real (shrinking) fret spacing to use. 1 = fully real, 0 = even. */
const REAL_SPACING_WEIGHT = 0.65

/** x of the metal fret wire `n` (fret 0 is the nut). */
export function fretX(n: number, totalFrets: number): number {
  const real = (1 - 2 ** (-n / 12)) / (1 - 2 ** (-totalFrets / 12))
  const even = n / totalFrets
  const t = real * REAL_SPACING_WEIGHT + even * (1 - REAL_SPACING_WEIGHT)
  return NUT_X + (BOARD_END_X - NUT_X) * t
}

/** x where a note on fret `n` is drawn: the middle of the fret space, or left of the nut for open strings. */
export function noteX(n: number, totalFrets: number): number {
  if (n === 0) return NUT_X - 32
  return (fretX(n - 1, totalFrets) + fretX(n, totalFrets)) / 2
}

/** y of a string. String 0 (low E) is drawn at the bottom, as you see it looking down at your guitar. */
export function stringY(string: number): number {
  return TOP_STRING_Y + (5 - string) * STRING_GAP
}

/** The clickable area for one fret on one string. */
export function hitBox(string: number, fret: number, totalFrets: number) {
  const x = fret === 0 ? NUT_X - 62 : fretX(fret - 1, totalFrets)
  const width = fret === 0 ? 58 : fretX(fret, totalFrets) - fretX(fret - 1, totalFrets)
  return { x, y: stringY(string) - STRING_GAP / 2, width, height: STRING_GAP }
}
