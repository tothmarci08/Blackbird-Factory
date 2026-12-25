import { describe, expect, it } from 'vitest'
import {
  CHORDS, PITCH_CLASSES, SCALES, chordFingering, commonVoicing, findVoicings, positionKey, scaleFingering, scalePositions, scaleType, voicingText,
  type ChordId, type Voicing,
} from '.'

/** Fingers from low E to high e, as guitar books print them: x for muted, 0 for open. */
const fingers = (v: Voicing) => {
  const { fingers: map } = chordFingering(v)
  return v.frets.map((fret, string) => (fret === null ? 'x' : (map.get(positionKey({ string, fret })) ?? 0))).join(' ')
}
const usual = (root: number, id: ChordId) => {
  const list = findVoicings(root, id, 15)
  return list[commonVoicing(list)]!
}

describe('chord fingering', () => {
  it('matches the usual way to hold well-known chords', () => {
    expect(fingers(usual(0, 'maj'))).toBe('x 3 2 0 1 0')
    expect(fingers(usual(7, 'maj'))).toBe('2 1 0 0 0 3')
    expect(fingers(usual(9, 'min'))).toBe('x 0 2 3 1 0')
    expect(fingers(usual(2, 'maj'))).toBe('x x 0 1 3 2')
    expect(fingers(usual(5, 'maj'))).toBe('1 3 4 2 1 1')
    expect(fingers(usual(11, 'min'))).toBe('x 1 3 4 2 1')
    expect(fingers(usual(0, 'dom9'))).toBe('x 2 1 3 3 3')
  })
  it('never needs a fifth finger, and never crosses fingers', () => {
    for (const root of PITCH_CLASSES)
      for (const c of CHORDS)
        for (const v of findVoicings(root, c.id, 22)) {
          const { fingers: map, flat } = chordFingering(v)
          const label = `${root} ${c.id} ${voicingText(v)}`
          const pressed = v.frets.flatMap((fret, string) => (fret ? [{ fret, finger: map.get(positionKey({ string, fret })) as number }] : []))
          for (const p of pressed) expect([1, 2, 3, 4], label).toContain(p.finger)
          for (const a of pressed)
            for (const b of pressed) {
              if (a.fret < b.fret) expect(a.finger, label).toBeLessThan(b.finger)
              if (a.finger === b.finger) expect(a.fret, label).toBe(b.fret)
            }
          // A flat finger must not cover a string that should ring open or sound a lower fret.
          for (const f of flat)
            for (const fret of v.frets.slice(f.from, f.to + 1)) if (fret !== null) expect(fret, label).toBeGreaterThanOrEqual(f.fret)
        }
  })
})

describe('the most common shape', () => {
  it('is the open chord where players use one, otherwise a barre chord', () => {
    expect(voicingText(usual(4, 'min'))).toBe('0 2 2 0 0 0')
    expect(voicingText(usual(0, 'min'))).toBe('x 3 5 5 4 3')
    expect(voicingText(usual(11, 'dom7'))).toBe('x 2 1 2 0 2')
    expect(voicingText(usual(10, 'maj'))).toBe('x 1 3 3 3 1')
  })
})

describe('scale fingering', () => {
  it('uses fingers 1 to 4 in order on every string, and none for open strings', () => {
    for (const root of PITCH_CLASSES)
      for (const s of SCALES)
        for (const p of scalePositions(root, s)) {
          const map = scaleFingering(p)
          for (let string = 0; string < 6; string++) {
            const frets = p.positions.filter((q) => q.string === string).map((q) => q.fret).sort((a, b) => a - b)
            const used = frets.filter((f) => f > 0).map((fret) => map.get(positionKey({ string, fret })) as number)
            const label = `${root} ${s.id} ${p.number} string ${string}`
            expect(used.every((f) => f >= 1 && f <= 4), label).toBe(true)
            expect(used.every((f, i) => i === 0 || f > used[i - 1]!), label).toBe(true)
            if (frets.includes(0)) expect(map.has(positionKey({ string, fret: 0 })), label).toBe(false)
          }
        }
  })
  it('plays the A minor pentatonic box with the usual fingers', () => {
    const map = scaleFingering(scalePositions(9, scaleType('minorPentatonic'))[0]!)
    expect([map.get('0-5'), map.get('0-8'), map.get('1-7'), map.get('5-8')]).toEqual([1, 4, 3, 4])
  })
})
