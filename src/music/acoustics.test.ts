import { describe, expect, it } from 'vitest'
import {
  CHORDS, SCALES, chordMove, chordType, explainNumber, explainQuality, fifthsFromRoot, fretMultiplier, isUnbrokenChain, labelSemitones,
  lettersTo, meetingPoints, overtoneMatches, overtones, pitchClass, ratioOf, scaleType, spell, toneHertz, walkInFifths,
} from '.'

describe('ratios', () => {
  it('are close to what the frets really do', () => {
    for (let s = 0; s <= 24; s++) {
      const { upper, lower } = ratioOf(s)
      expect(Math.abs(upper / lower / fretMultiplier(s) - 1), `${s}`).toBeLessThan(0.011)
    }
    expect(ratioOf(7)).toEqual({ upper: 3, lower: 2 })
    expect(ratioOf(12)).toEqual({ upper: 2, lower: 1 })
    expect(ratioOf(14)).toEqual({ upper: 9, lower: 4 })
  })
  it('meet often for a 5th, rarely for a 2nd, and never for a tritone', () => {
    expect([12, 7, 5, 4, 3, 2, 6, 1].map((s) => meetingPoints(s).length)).toEqual([12, 6, 4, 3, 2, 1, 0, 0])
  })
  it('find the shared pattern of a whole chord', () => {
    expect(meetingPoints(0, 4, 7)).toEqual([4, 8, 12]) // major, 4 : 5 : 6
    expect(meetingPoints(0, 3, 7)).toEqual([10]) // minor, 10 : 12 : 15
    expect(meetingPoints(0, 3, 6)).toEqual([]) // diminished
  })
  it('find the overtones two notes share', () => {
    expect(overtoneMatches(7)).toEqual([{ low: 3, high: 2 }, { low: 6, high: 4 }])
    expect(overtoneMatches(4)).toEqual([{ low: 5, high: 4 }])
    expect(overtoneMatches(6)).toEqual([])
  })
  it('give the whole-number patterns named in the chord texts', () => {
    const pattern = (id: Parameters<typeof chordType>[0], base: number) =>
      chordType(id).tones.map((t) => (base * ratioOf(t.semitones).upper) / ratioOf(t.semitones).lower)
    expect(pattern('maj', 4)).toEqual([4, 5, 6])
    expect(pattern('min', 10)).toEqual([10, 12, 15])
    expect(pattern('sus2', 8)).toEqual([8, 9, 12])
    expect(pattern('sus4', 6)).toEqual([6, 8, 9])
    expect(pattern('maj7', 8)).toEqual([8, 10, 12, 15])
    expect(pattern('add9', 4)).toEqual([4, 5, 6, 9])
    expect(pattern('six', 12)).toEqual([12, 15, 18, 20])
  })
})

describe('hertz', () => {
  it('uses real pitches', () => {
    expect(toneHertz(9, 0)).toBeCloseTo(220)
    expect(toneHertz(9, 12)).toBeCloseTo(440)
  })
  it('finds a major chord inside one string', () => {
    const inA = overtones('A', 9)
    expect(inA.map((o) => o.name)).toEqual(['A', 'A', 'E', 'A', 'C#', 'E'])
    expect(inA.map((o) => Math.round(o.hertz))).toEqual([220, 440, 660, 880, 1100, 1320])
    // Each overtone really is that note, to within a fraction of a fret.
    const semitones = [0, 12, 19, 24, 28, 31]
    inA.forEach((o, i) => expect(Math.abs(12 * Math.log2(o.hertz / 220) - semitones[i]!)).toBeLessThan(0.2))
  })
})

describe('interval names', () => {
  it('counts letters', () => {
    expect(lettersTo('C', 'b3')).toEqual(['C', 'D', 'E'])
    expect(lettersTo('F#', '5')).toEqual(['F', 'G', 'A', 'B', 'C'])
    expect(explainNumber('A', '3')).toBe('Count letters from A: A, B, C. That is 3, so it is a 3rd.')
  })
  it('explains every quality used in the app', () => {
    for (const { tones } of [...CHORDS, ...SCALES]) for (const t of tones) expect(explainQuality(t.label)).toMatch(/\.$/)
    expect(explainQuality('b3')).toContain('3 frets (minor) and 4 frets (major). This is the small one')
    expect(explainQuality('6')).toContain('8 frets (minor) and 9 frets (major). This is the big one')
  })
})

describe('chain of 5ths', () => {
  it('places every tone where stacking 5ths would land', () => {
    for (const { tones } of SCALES) for (const t of tones) expect(pitchClass(fifthsFromRoot(t.label) * 7)).toBe(labelSemitones(t.label))
  })
  it('knows which scales are unbroken', () => {
    const broken = SCALES.filter((s) => !isUnbrokenChain(s.tones)).map((s) => s.id)
    expect(broken).toEqual(['blues', 'harmonicMinor', 'melodicMinor'])
  })
})

describe('chordMove', () => {
  const chord = (root: number, id: Parameters<typeof chordType>[0]) => spell(root, chordType(id).tones)
  it('shows G7 falling into C', () => {
    const { kept, moves } = chordMove(chord(7, 'dom7'), chord(0, 'maj'))
    expect(kept.map((t) => t.name)).toEqual(['G'])
    expect(moves.map((m) => [m.from.name, m.to.name, m.frets])).toEqual([['B', 'C', 1], ['F', 'E', -1]])
  })
  it('moves each old note once when it can', () => {
    const { moves } = chordMove(chord(0, 'maj'), chord(7, 'maj'))
    expect(moves.map((m) => [m.from.name, m.to.name, m.frets])).toEqual([['C', 'B', -1], ['E', 'D', -2]])
    expect(chordMove(chord(0, 'maj'), chord(7, 'dom7')).moves.map((m) => m.to.name)).toEqual(['B', 'D', 'F'])
  })
  it('has nothing to move between a chord and itself', () => {
    expect(chordMove(chord(0, 'maj'), chord(0, 'maj')).moves).toEqual([])
    expect(scaleType('major').tones).toHaveLength(7)
  })
})

describe('walkInFifths', () => {
  it('reaches notes with only 5ths and octaves', () => {
    expect(walkInFifths(9, '1')).toMatchObject({ steps: 0, octaves: 0 })
    expect(walkInFifths(9, '5')).toMatchObject({ steps: 1, octaves: 0, hertz: 330 })
    expect(walkInFifths(9, '4')).toMatchObject({ steps: -1, octaves: 1 })
  })
  it('lands less than 1% from the fret for every scale note', () => {
    for (const t of SCALES.flatMap((s) => s.tones)) {
      const hz = toneHertz(0, t.semitones)
      expect(Math.abs(walkInFifths(0, t.label).hertz / hz - 1), t.label).toBeLessThan(0.01)
    }
  })
})
