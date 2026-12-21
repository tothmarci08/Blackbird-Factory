import { describe, expect, it } from 'vitest'
import { neckMarks, type NeckMarkOptions } from './neckMarks'

const base: NeckMarkOptions = { root: 0, view: 'one', naturalOnly: false, frets: 12, labels: 'names', accidental: 'sharp' }

describe('neckMarks', () => {
  it('shows only the root in "one" view', () => {
    const m = neckMarks(base)
    expect([...m.keys()]).toEqual(['0-8', '1-3', '2-10', '3-5', '4-1', '5-8'])
    expect(m.get('1-3')).toMatchObject({ label: 'C', emphasis: 'strong', color: 'var(--interval-root)' })
  })

  it('shows every note in "all" view', () => {
    expect(neckMarks({ ...base, view: 'all' }).size).toBe(6 * 13)
  })

  it('can hide sharps and flats, but never the root', () => {
    const m = neckMarks({ ...base, root: 1, view: 'all', naturalOnly: true })
    const labels = new Set([...m.values()].map((x) => x.label))
    expect(labels).toEqual(new Set(['C#', 'C', 'D', 'E', 'F', 'G', 'A', 'B']))
  })

  it('labels intervals with their colours', () => {
    const m = neckMarks({ ...base, root: 9, view: 'all', labels: 'intervals' }) // A
    expect(m.get('1-0')).toMatchObject({ label: '1' }) // open A string
    expect(m.get('1-3')).toMatchObject({ label: 'b3', color: 'var(--interval-third)' }) // C
    expect(m.get('1-7')).toMatchObject({ label: '5', color: 'var(--interval-fifth)' }) // E
  })

  it('spells black keys with the chosen accidental', () => {
    const m = neckMarks({ ...base, root: 10, accidental: 'flat' })
    expect(m.get('1-1')?.label).toBe('Bb')
  })
})
