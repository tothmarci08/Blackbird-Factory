import { describe, expect, it } from 'vitest'
import { chordType, scaleType, spell } from '../../music'
import { changeSentence, listWords } from './sentences'

const chordChange = (root: number, from: Parameters<typeof chordType>[0], to: Parameters<typeof chordType>[0]) =>
  changeSentence(chordType(from).tones, spell(root, chordType(to).tones))

describe('sentences', () => {
  it('joins words', () => {
    expect(listWords(['C'])).toBe('C')
    expect(listWords(['C', 'E', 'G'])).toBe('C, E and G')
  })
  it('says how one chord becomes another', () => {
    expect(chordChange(0, 'maj', 'min')).toBe('The 3 moves down 1 fret, from E to Eb.')
    expect(chordChange(0, 'maj', 'dom7')).toBe('Add Bb (the b7).')
    expect(chordChange(9, 'maj', 'p5')).toBe('Leave out C# (the 3).')
  })
  it('works for scales too', () => {
    expect(changeSentence(scaleType('minor').tones, spell(2, scaleType('dorian').tones))).toBe('The b6 moves up 1 fret, from Bb to B.')
  })
})
