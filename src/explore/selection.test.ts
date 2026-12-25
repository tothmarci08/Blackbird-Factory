import { describe, expect, it } from 'vitest'
import { DEFAULT_SELECTION, formatHash, parseHash, parseSelection } from './selection'

describe('selection in the address', () => {
  it('reads a link to a chord', () => {
    expect(parseHash('#/chords?root=Eb&type=min7', DEFAULT_SELECTION)).toEqual({
      ...DEFAULT_SELECTION, page: 'chords', root: 3, chord: 'min7',
    })
  })
  it('survives a round trip on every page', () => {
    for (const page of ['neck', 'intervals', 'chords', 'scales', 'circle'] as const) {
      const s = { page, root: 6, chord: 'maj', scale: 'major', mode: 'major', interval: page === 'intervals' ? '#4' : '5' } as const
      expect(parseHash(formatHash(s), DEFAULT_SELECTION)).toEqual(s)
    }
  })
  it('needs nothing but the page for the words and the settings', () => {
    for (const page of ['words', 'settings'] as const) {
      expect(formatHash({ ...DEFAULT_SELECTION, page })).toBe(`#/${page}`)
      expect(parseHash(`#/${page}`, { ...DEFAULT_SELECTION, root: 4 })).toEqual({ ...DEFAULT_SELECTION, page, root: 4 })
    }
  })
  it('keeps the root when a link leaves it out', () => {
    expect(parseHash('#/scales', { ...DEFAULT_SELECTION, root: 9 })).toMatchObject({ page: 'scales', root: 9 })
  })
  it('ignores values it does not know', () => {
    expect(parseHash('#/chords?root=H&type=toString', DEFAULT_SELECTION)).toEqual({ ...DEFAULT_SELECTION, page: 'chords' })
    expect(parseHash('#/quiz', DEFAULT_SELECTION)).toEqual(DEFAULT_SELECTION)
    expect(parseSelection('{"broken"')).toEqual(DEFAULT_SELECTION)
  })
})
