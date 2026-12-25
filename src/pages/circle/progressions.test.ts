import { describe, expect, it } from 'vitest'
import { chordFromNumeral, diatonicChords, keyOf, keysWithChord, scaleType } from '../../music'
import { PROGRESSIONS, chordJob } from './progressions'

describe('progressions', () => {
  it('can all be read in every key', () => {
    for (const p of PROGRESSIONS)
      for (let root = 0; root < 12; root++)
        for (const n of p.numerals) expect(chordFromNumeral(n, keyOf(root, p.mode)).tones.length).toBeGreaterThan(2)
  })
  it('gives the chords you would expect in C', () => {
    const inKey = (id: string, root: number) => {
      const p = PROGRESSIONS.find((x) => x.id === id)!
      return p.numerals.map((n) => chordFromNumeral(n, keyOf(root, p.mode)).symbol).join(' ')
    }
    expect(inKey('four-chord', 0)).toBe('C G Am F')
    expect(inKey('two-five-one', 0)).toBe('Dm7 G7 Cmaj7 Cmaj7')
    expect(inKey('descending', 9)).toBe('Am G F E')
    expect(inKey('minor-two-five', 9)).toBe('Bm7b5 E7 Am7 Am7')
  })
  it('backs up the claims in the texts', () => {
    const [I, , , IV, V, vi] = diatonicChords(0, scaleType('major'), 3)
    const changed = (a: typeof I, b: typeof I) => b!.tones.filter((t) => !a!.tones.some((u) => u.pc === t.pc)).length
    expect([changed(I, vi), changed(vi, IV)]).toEqual([1, 1])
    expect(new Set([I, IV, V].flatMap((c) => c!.tones.map((t) => t.pc))).size).toBe(7)
  })
  it('only promises what the notes really do', () => {
    const C = keyOf(0, 'major')
    const Am = keyOf(9, 'minor')
    const shared = (a: string, b: string, key = C) => {
      const [x, y] = [chordFromNumeral(a, key), chordFromNumeral(b, key)]
      return x.tones.filter((t) => y.tones.some((u) => u.pc === t.pc)).length
    }
    expect(shared('vi', 'I')).toBe(2)
    expect(shared('IV', 'V')).toBe(0)
    expect(shared('iiø7', 'V7', Am)).toBe(2)
    // Two major chords 2 frets apart are the IV and V of a single major key.
    const homes = ['IV', 'V'].map((n) => keysWithChord(chordFromNumeral(n, C).root, 'maj').map((k) => k.key.root))
    expect(homes[0]!.filter((r) => homes[1]!.includes(r))).toEqual([0])
  })
  it('knows that a major V pulls harder in minor', () => {
    expect(chordJob('minor', 4, 'v')).toBe('leads home')
    expect(chordJob('minor', 4, 'V7')).toBe('pulls home')
    expect(chordJob('minor', 6, 'VII')).toBe('leads home')
  })
})
