import { describe, expect, it } from 'vitest'
import { INTERVAL_SOUND } from '../../components/IntervalCard/intervalCopy'
import { CHORDS, SCALES, chordType, isIntervalLabel, phraseNotes } from '../../music'
import { CHORD_COPY, CHORD_EXAMPLE, CHORD_READING, TONE_ROLES } from '../chords/chordCopy'
import { DEGREE_ROLES, SCALE_COPY, SCALE_NAMES, SCALE_PHRASES } from '../scales/scaleCopy'
import { fillText } from './fillText'

describe('fillText', () => {
  it('puts in real notes and their speeds', () => {
    expect(fillText('{1} at {1:hz}, then {b3} and {#5}', 'C', 0)).toBe('C at 131 Hz, then Eb and G#')
    expect(fillText('a {3} and a {5}', 'C', 0)).toBe('an E and a G')
    expect(fillText('{5:hz}', 'A', 9)).toBe('330 Hz')
  })
  it('understands every placeholder in the chord and scale texts', () => {
    const texts = [
      ...CHORDS.flatMap((c) => [...CHORD_COPY[c.id].why, CHORD_READING[c.id], CHORD_EXAMPLE[c.id].text]),
      ...SCALES.flatMap((s) => [...SCALE_COPY[s.id].why, SCALE_PHRASES[s.id].text, SCALE_NAMES[s.id]]),
    ]
    for (const text of texts) expect(fillText(text, 'D', 2)).not.toMatch(/[{}]|undefined|NaN/)
  })
})

describe('texts', () => {
  it('use every chord in its own example', () => {
    for (const c of CHORDS) {
      const { chords } = CHORD_EXAMPLE[c.id]
      expect(chords.some(([step, id]) => step === '1' && id === c.id), c.id).toBe(true)
      for (const [step, id] of chords) expect(chordType(id) && (step === '1' || isIntervalLabel(step)), step).toBeTruthy()
    }
  })
  it('keep every phrase inside its scale', () => {
    for (const s of SCALES)
      for (const n of phraseNotes(SCALE_PHRASES[s.id].notes)) expect(s.tones.map((t) => t.label), s.id).toContain(n.label)
  })
  it('cover every note of every chord and scale', () => {
    for (const t of CHORDS.flatMap((c) => c.tones)) expect(TONE_ROLES[t.label], t.label).toBeTruthy()
    for (const t of SCALES.flatMap((s) => s.tones)) expect(DEGREE_ROLES[t.label], t.label).toBeTruthy()
    for (const t of CHORDS.flatMap((c) => c.tones).filter((x) => x.semitones)) expect(INTERVAL_SOUND[t.semitones], t.label).toBeTruthy()
  })
})
