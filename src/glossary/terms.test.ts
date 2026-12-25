import { describe, expect, it } from 'vitest'
import { CHORDS, INTERVALS, SCALES } from '../music'
import { CHORD_NAME_TERMS } from '../pages/chords/chordCopy'
import { TERMS, TERM_GROUPS, findTerms, term } from './terms'

const idsIn = (text: string) => findTerms(text, new Set()).flatMap((p) => p.term?.id ?? [])

describe('the glossary', () => {
  it('has one full entry per word, in a group that exists', () => {
    expect(new Set(TERMS.map((t) => t.id)).size).toBe(TERMS.length)
    for (const t of TERMS) {
      expect(t.means.length, t.id).toBeGreaterThan(20)
      expect(t.name.length, t.id).toBeGreaterThan(15)
      expect(TERM_GROUPS.some((g) => g.id === t.group), t.id).toBe(true)
    }
  })
  it('explains the name of every interval, scale and chord', () => {
    for (const i of INTERVALS) expect(idsIn(`a ${i.name}`).length, i.name).toBeGreaterThan(0)
    for (const s of SCALES) expect(idsIn(`the ${s.name} scale`).length, s.name).toBeGreaterThan(0)
    for (const c of CHORDS) for (const id of CHORD_NAME_TERMS[c.id]) expect(term(id).name).toBeTruthy()
  })
})

describe('findTerms', () => {
  it('keeps the text as it was', () => {
    const text = 'Octaves blend. A minor 3rd, then harmonic minor, then another octave.'
    expect(findTerms(text, new Set()).map((p) => p.text).join('')).toBe(text)
    expect(idsIn(text)).toEqual(['octave', 'third', 'harmonicMinor'])
  })
  it('marks a word once, also across texts', () => {
    const seen = new Set<string>()
    findTerms('the root', seen)
    expect(findTerms('the root again', seen)).toEqual([{ text: 'the root again' }])
  })
  it('knows an interval from a place in a row', () => {
    expect(idsIn('Touch it above the 7th fret, on the 5th step.')).toEqual([])
    expect(idsIn('a perfect 5th')).toEqual(['fifth'])
  })
  it('leaves parts of longer words alone', () => {
    expect(idsIn('monkeys, barely, embarrassed, grassroots')).toEqual([])
  })
})
