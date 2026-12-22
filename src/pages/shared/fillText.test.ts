import { describe, expect, it } from 'vitest'
import { INTERVAL_SOUND } from '../../components/IntervalCard/intervalCopy'
import { CHORDS, SCALES } from '../../music'
import { CHORD_COPY, TONE_ROLES } from '../chords/chordCopy'
import { DEGREE_ROLES, SCALE_COPY } from '../scales/scaleCopy'
import { fillText } from './fillText'

describe('fillText', () => {
  it('puts in real notes and their speeds', () => {
    expect(fillText('{1} at {1:hz}, then {b3} and {#5}', 'C', 0)).toBe('C at 131 Hz, then Eb and G#')
    expect(fillText('{5:hz}', 'A', 9)).toBe('330 Hz')
  })
  it('understands every placeholder in the chord and scale texts', () => {
    const texts = [...CHORDS.flatMap((c) => CHORD_COPY[c.id].why), ...SCALES.flatMap((s) => SCALE_COPY[s.id].why)]
    for (const text of texts) expect(fillText(text, 'D', 2)).not.toMatch(/[{}]|undefined|NaN/)
  })
})

describe('texts', () => {
  it('cover every note of every chord and scale', () => {
    for (const t of CHORDS.flatMap((c) => c.tones)) expect(TONE_ROLES[t.label], t.label).toBeTruthy()
    for (const t of SCALES.flatMap((s) => s.tones)) expect(DEGREE_ROLES[t.label], t.label).toBeTruthy()
    for (const t of CHORDS.flatMap((c) => c.tones).filter((x) => x.semitones)) expect(INTERVAL_SOUND[t.semitones], t.label).toBeTruthy()
  })
})
