import { describe, expect, it } from 'vitest'
import { noteName } from './notes'
import { STANDARD_TUNING, midiAt, pitchClassAt, positionKey, positionsOf } from './tuning'

describe('standard tuning', () => {
  it('is E A D G B E from low to high', () => {
    expect(STANDARD_TUNING.map((s) => noteName(s.open))).toEqual(['E', 'A', 'D', 'G', 'B', 'E'])
  })
  it('has strings a 4th (5 frets) apart, except G to B (4 frets)', () => {
    const gaps = STANDARD_TUNING.slice(1).map((s, i) => s.open - STANDARD_TUNING[i]!.open)
    expect(gaps).toEqual([5, 5, 5, 4, 5])
  })
})

describe('notes on the neck', () => {
  it('finds the note at a string and fret', () => {
    expect(noteName(pitchClassAt({ string: 0, fret: 5 }))).toBe('A') // 5th fret matches next open string
    expect(noteName(pitchClassAt({ string: 3, fret: 4 }))).toBe('B') // G string: 4th fret is B
    expect(noteName(pitchClassAt({ string: 1, fret: 3 }))).toBe('C')
    expect(midiAt({ string: 0, fret: 12 })).toBe(52) // octave up
  })
  it('rejects strings that do not exist', () => {
    expect(() => midiAt({ string: 6, fret: 0 })).toThrow(RangeError)
  })
  it('lists every position of a note', () => {
    const cs = positionsOf(0, 12) // every C up to fret 12
    expect(cs.map(positionKey)).toEqual(['0-8', '1-3', '2-10', '3-5', '4-1', '5-8'])
  })
})
