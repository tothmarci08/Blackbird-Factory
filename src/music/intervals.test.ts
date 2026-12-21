import { describe, expect, it } from 'vitest'
import { INTERVALS, intervalBetween, intervalColor, intervalColorVar } from './intervals'

describe('intervalBetween', () => {
  it('measures upward from the root, ignoring octaves', () => {
    expect(intervalBetween(0, 4).name).toBe('major 3rd') // C to E
    expect(intervalBetween(9, 0).short).toBe('b3') // A to C
    expect(intervalBetween(40, 47).name).toBe('perfect 5th') // low E to B
    expect(intervalBetween(7, 7).short).toBe('1')
  })
  it('lists all 12 intervals in order', () => {
    expect(INTERVALS.map((i) => i.semitones)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
  })
})

describe('intervalColor', () => {
  it('follows the app-wide colour rules', () => {
    expect(intervalColor(0)).toBe('root')
    expect(intervalColor(3)).toBe('third')
    expect(intervalColor(4)).toBe('third')
    expect(intervalColor(6)).toBe('flat5')
    expect(intervalColor(7)).toBe('fifth')
    expect(intervalColor(10)).toBe('seventh')
    expect(intervalColor(12)).toBe('root')
  })
  it('maps to a CSS variable', () => {
    expect(intervalColorVar(7)).toBe('var(--interval-fifth)')
  })
})
