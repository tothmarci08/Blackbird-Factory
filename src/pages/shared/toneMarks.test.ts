import { describe, expect, it } from 'vitest'
import { chordType, findVoicings, scaleType, spell, voicingKeys } from '../../music'
import { chordInScaleMarks, describeNote, toneMarks } from './toneMarks'

const cMajor = spell(0, chordType('maj').tones)
const cScale = spell(0, scaleType('major').tones)
const base = { frets: 15, labels: 'names' } as const

describe('toneMarks', () => {
  it('marks chord notes with their own colours', () => {
    const m = toneMarks({ ...base, tones: cMajor })
    expect(m.get('1-3')).toMatchObject({ label: 'C', color: 'var(--interval-root)', emphasis: 'strong' })
    expect(m.get('0-0')).toMatchObject({ label: 'E', color: 'var(--interval-third)', emphasis: 'normal' })
    expect(m.has('0-1')).toBe(false) // F is not in C major
  })
  it('fades everything outside a chosen shape', () => {
    const shape = findVoicings(0, 'maj', 15)[0]!
    const m = toneMarks({ ...base, tones: cMajor, focus: voicingKeys(shape) })
    expect([...m.values()].filter((x) => x.emphasis !== 'faint')).toHaveLength(5)
  })
  it('counts intervals from the chord root when a chord is lit up in a scale', () => {
    const g = spell(7, chordType('maj').tones)
    const m = chordInScaleMarks(cScale, g, { frets: 15, labels: 'intervals' })
    expect(m.get('0-3')).toMatchObject({ label: '1' }) // G
    expect(m.get('1-3')).toMatchObject({ label: '', emphasis: 'soft' }) // C is only in the scale
  })
})

describe('describeNote', () => {
  it('explains a note from the chord', () => {
    expect(describeNote(4, cMajor, 'C major')).toBe('E is the major 3rd of C major.')
    expect(describeNote(0, cMajor, 'C major')).toBe('C is the root of C major.')
    expect(describeNote(6, cMajor, 'C major')).toBe("F#/Gb isn't part of C major.")
  })
})
