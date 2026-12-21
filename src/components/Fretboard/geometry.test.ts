import { describe, expect, it } from 'vitest'
import { BOARD_END_X, NUT_X, fretX, hitBox, noteX, stringY } from './geometry'

describe('fretboard geometry', () => {
  it('starts at the nut and ends at the last fret', () => {
    for (const frets of [15, 22]) {
      expect(fretX(0, frets)).toBe(NUT_X)
      expect(fretX(frets, frets)).toBeCloseTo(BOARD_END_X)
    }
  })

  it('makes frets narrower up the neck', () => {
    const widths = Array.from({ length: 22 }, (_, i) => fretX(i + 1, 22) - fretX(i, 22))
    for (let i = 1; i < widths.length; i++) expect(widths[i]!).toBeLessThan(widths[i - 1]!)
  })

  it('keeps the smallest fret wide enough to click', () => {
    expect(fretX(22, 22) - fretX(21, 22)).toBeGreaterThan(30)
  })

  it('puts notes between fret wires, and open notes left of the nut', () => {
    expect(noteX(0, 15)).toBeLessThan(NUT_X)
    expect(noteX(1, 15)).toBeGreaterThan(fretX(0, 15))
    expect(noteX(1, 15)).toBeLessThan(fretX(1, 15))
  })

  it('draws the low E string at the bottom', () => {
    expect(stringY(0)).toBeGreaterThan(stringY(5))
  })

  it('gives every fret a hit box that touches its neighbours', () => {
    const a = hitBox(2, 4, 15)
    const b = hitBox(2, 5, 15)
    expect(a.x + a.width).toBeCloseTo(b.x)
  })
})
