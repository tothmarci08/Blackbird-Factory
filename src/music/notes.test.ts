import { describe, expect, it } from 'vitest'
import { frequency, isNatural, noteName, noteNameBoth, pitchClass } from './notes'

describe('pitchClass', () => {
  it('wraps octaves and negatives into 0..11', () => {
    expect(pitchClass(0)).toBe(0)
    expect(pitchClass(12)).toBe(0)
    expect(pitchClass(64)).toBe(4) // high e string is an E
    expect(pitchClass(-1)).toBe(11)
    expect(pitchClass(-13)).toBe(11)
  })
})

describe('noteName', () => {
  it('uses English names with sharps by default', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((p) => noteName(p))).toEqual([
      'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
    ])
  })
  it('can spell black keys with flats', () => {
    expect(noteName(10, 'flat')).toBe('Bb')
    expect(noteName(11, 'flat')).toBe('B') // B, never H
  })
  it('shows both spellings when asked', () => {
    expect(noteNameBoth(1)).toBe('C#/Db')
    expect(noteNameBoth(4)).toBe('E')
  })
})

describe('isNatural', () => {
  it('has seven natural notes, with no sharp between B-C and E-F', () => {
    const naturals = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(isNatural).map((p) => noteName(p))
    expect(naturals).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B'])
  })
})

describe('frequency', () => {
  it('tunes A4 to 440 Hz and doubles every octave', () => {
    expect(frequency(69)).toBeCloseTo(440)
    expect(frequency(81)).toBeCloseTo(880)
    expect(frequency(40)).toBeCloseTo(82.41, 1) // low E string
  })
})
