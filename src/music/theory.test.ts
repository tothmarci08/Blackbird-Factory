import { describe, expect, it } from 'vitest'
import {
  CHORDS, CIRCLE, SCALES, chordFromNumeral, chordType, diatonicChords, diffTones, findVoicings, gapName, keyOf, keysWithChord,
  labelSemitones, midiAt, newNotes, optionalSemitones, pitchClass, pitchOfName, relativeKey, rootNameFor, scalePositions, scaleSteps,
  scaleType, spell, toneColor, toneName, tones, voicingPositions, voicingText, highestFret, PITCH_CLASSES, circleIndex,
  homeChord, leanings, oneStringStart, phraseNotes, phrasePositions,
} from '.'

const names = (list: { name: string }[]) => list.map((t) => t.name).join(' ')
const chordNotes = (root: number, id: Parameters<typeof chordType>[0]) => names(spell(root, chordType(id).tones))

describe('tones', () => {
  it('reads labels as half steps', () => {
    expect(['1', 'b3', '#4', '#5', 'bb7', '9'].map(labelSemitones)).toEqual([0, 3, 6, 8, 9, 14])
  })
  it('names and colours a tone by the step it stands for', () => {
    expect(toneName('b3')).toBe('minor 3rd')
    expect(toneName('#5')).toBe('augmented 5th')
    expect(toneColor('bb7')).toBe('seventh')
    expect(toneColor('9')).toBe('second')
    expect(toneColor('#4')).toBe('flat5')
    expect(gapName(3)).toBe('minor 3rd')
    expect(gapName(12)).toBe('octave')
  })
  it('finds what changes between chords', () => {
    expect(diffTones(tones('1 3 5'), tones('1 b3 5')).moved.map((m) => [m.from.label, m.to.label])).toEqual([['3', 'b3']])
    expect(diffTones(tones('1 3 5'), tones('1 3 5 b7')).added.map((t) => t.label)).toEqual(['b7'])
    expect(diffTones(tones('1 3 5'), tones('1 5')).removed.map((t) => t.label)).toEqual(['3'])
  })
})

describe('spelling', () => {
  it('gives every step its own letter', () => {
    expect(chordNotes(0, 'min')).toBe('C Eb G')
    expect(chordNotes(2, 'maj')).toBe('D F# A')
    expect(names(spell(5, scaleType('major').tones))).toBe('F G A Bb C D E')
    expect(names(spell(6, scaleType('major').tones))).toBe('F# G# A# B C# D# E#')
    expect(names(spell(6, scaleType('major').tones, 'flat'))).toBe('Gb Ab Bb Cb Db Eb F')
  })
  it('picks the simpler root name, whatever the preference', () => {
    expect(rootNameFor(1, scaleType('major').tones, 'sharp')).toBe('Db')
    expect(rootNameFor(1, scaleType('minor').tones, 'flat')).toBe('C#')
  })
  it('replaces double sharps and flats with everyday names', () => {
    expect(chordNotes(0, 'dim7')).toBe('C Eb Gb A')
    expect(chordNotes(11, 'aug')).toBe('B D# G')
  })
  it('always names the right pitch', () => {
    for (const root of PITCH_CLASSES)
      for (const type of [...CHORDS, ...SCALES])
        for (const pref of ['sharp', 'flat'] as const)
          for (const t of spell(root, type.tones, pref)) expect(pitchOfName(t.name)).toBe(pitchClass(root + t.semitones))
  })
})

describe('voicings', () => {
  const shapes = (root: number, id: Parameters<typeof chordType>[0]) => findVoicings(root, id, 15).map(voicingText)

  it('includes the chords everyone learns first', () => {
    expect(shapes(0, 'maj')).toContain('x 3 2 0 1 0')
    expect(shapes(7, 'maj')).toContain('3 2 0 0 0 3')
    expect(shapes(2, 'maj')).toContain('x x 0 2 3 2')
    expect(shapes(5, 'maj')).toContain('1 3 3 2 1 1')
    expect(shapes(9, 'min')).toContain('x 0 2 2 1 0')
    expect(shapes(11, 'min')).toContain('x 2 4 4 3 2')
    expect(shapes(11, 'dom7')).toContain('x 2 1 2 0 2')
    expect(shapes(9, 'p5')).toContain('5 7 7 x x x')
  })
  it('marks the barre on an F chord but not on an open C', () => {
    expect(findVoicings(5, 'maj', 15)[0]?.barre).toEqual({ fret: 1, from: 0, to: 5 })
    expect(findVoicings(0, 'maj', 15)[0]?.barre).toBeUndefined()
  })
  it('only contains notes of the chord, has them all, and puts the root in the bass', () => {
    for (const root of PITCH_CLASSES)
      for (const c of CHORDS)
        for (const frets of [15, 22]) {
          const found = findVoicings(root, c.id, frets)
          expect(found.length, `${root} ${c.id}`).toBeGreaterThan(1)
          for (const v of found) {
            const label = `${root} ${c.id} ${voicingText(v)}`
            const heard = voicingPositions(v).map((p) => pitchClass(midiAt(p) - root))
            const wanted = c.tones.map((t) => pitchClass(t.semitones))
            expect(heard[0], label).toBe(0)
            expect(heard.every((h) => wanted.includes(h)), label).toBe(true)
            expect(wanted.every((w) => heard.includes(w) || optionalSemitones(c.id).includes(w)), label).toBe(true)
            expect(highestFret(v), label).toBeLessThanOrEqual(frets)
          }
        }
  })
  it('can be played with four fingers inside four frets', () => {
    for (const root of PITCH_CLASSES)
      for (const c of CHORDS)
        for (const v of findVoicings(root, c.id, 15)) {
          const label = `${root} ${c.id} ${voicingText(v)}`
          const fretted = v.frets.filter((f): f is number => !!f)
          const underBarre = v.barre ? fretted.filter((f) => f === v.barre!.fret).length - 1 : 0
          // A finger may also flatten over neighbouring strings on its fret (as in an A-shape barre chord).
          const flattened = v.frets.filter((f, i) => !!f && f !== v.barre?.fret && f === v.frets[i - 1]).length
          expect(fretted.length - underBarre - flattened, label).toBeLessThanOrEqual(4)
          expect(Math.max(...fretted) - Math.min(...fretted), label).toBeLessThanOrEqual(3)
        }
  })
})

describe('scales', () => {
  it('knows the step patterns', () => {
    expect(scaleSteps(scaleType('major').tones)).toEqual([2, 2, 1, 2, 2, 2, 1])
    expect(scaleSteps(scaleType('minorPentatonic').tones)).toEqual([3, 2, 2, 3, 2])
    for (const s of SCALES) expect(scaleSteps(s.tones).reduce((a, b) => a + b)).toBe(12)
  })
  it('gives each mode the notes of its parent major scale', () => {
    for (const s of SCALES.filter((x) => x.modeOffset !== undefined)) {
      const mode = s.tones.map((t) => pitchClass(t.semitones + s.modeOffset!)).sort((a, b) => a - b)
      expect(mode, s.id).toEqual([0, 2, 4, 5, 7, 9, 11])
    }
  })
  it('builds the familiar A minor pentatonic box at fret 5', () => {
    const box = scalePositions(9, scaleType('minorPentatonic'))[0]!
    const perString = [0, 1, 2, 3, 4, 5].map((s) => box.positions.filter((p) => p.string === s).map((p) => p.fret))
    expect(perString).toEqual([[5, 8], [5, 7], [5, 7], [5, 7], [5, 8], [5, 8]])
  })
  it('adds the blue note to the box', () => {
    const box = scalePositions(9, scaleType('blues'))[0]!
    expect(box.positions).toContainEqual({ string: 1, fret: 6 })
    expect(box.positions).toContainEqual({ string: 3, fret: 8 })
  })
  it('keeps every position on the neck, in the scale and within reach', () => {
    for (const root of PITCH_CLASSES)
      for (const s of SCALES)
        for (const p of scalePositions(root, s)) {
          const pcs = s.tones.map((t) => t.semitones)
          expect(p.lowest).toBeGreaterThanOrEqual(0)
          expect(p.highest).toBeLessThanOrEqual(22)
          for (const string of [0, 1, 2, 3, 4, 5]) {
            const frets = p.positions.filter((x) => x.string === string).map((x) => x.fret)
            expect(Math.max(...frets) - Math.min(...frets), `${root} ${s.id} ${p.number}`).toBeLessThanOrEqual(5)
          }
          expect(p.positions.every((x) => pcs.includes(pitchClass(midiAt(x) - root)))).toBe(true)
        }
  })
})

describe('keys', () => {
  it('builds the chords of a key', () => {
    const c = diatonicChords(0, scaleType('major'), 3)
    expect(c.map((x) => x.symbol)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim'])
    expect(c.map((x) => x.numeral)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'])
    expect(diatonicChords(0, scaleType('major'), 4).map((x) => x.symbol)).toEqual(['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7b5'])
    expect(diatonicChords(9, scaleType('minor'), 3).map((x) => x.numeral)).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'])
  })
  it('handles the unusual chords of harmonic minor', () => {
    expect(diatonicChords(9, scaleType('harmonicMinor'), 4).map((x) => x.symbol)).toEqual([
      'Am(maj7)', 'Bm7b5', 'Cmaj7#5', 'Dm7', 'E7', 'Fmaj7', 'G#dim7',
    ])
  })
  it('has no stacked chords for pentatonics', () => {
    expect(diatonicChords(0, scaleType('minorPentatonic'), 3)).toEqual([])
  })
  it('walks the circle, adding one sharp at a time', () => {
    expect(CIRCLE.map((r) => keyOf(r, 'major').short)).toEqual(['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'])
    expect(CIRCLE.map((r) => keyOf(r, 'major').accidentals.length)).toEqual([0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1])
    expect(newNotes(keyOf(0, 'major').scale, keyOf(7, 'major').scale)).toMatchObject({ gone: [{ name: 'F' }], fresh: [{ name: 'F#' }] })
  })
  it('knows relative keys', () => {
    expect(relativeKey(0, 'major').name).toBe('A minor')
    expect(relativeKey(9, 'minor').name).toBe('C major')
    expect(circleIndex(9, 'minor')).toBe(0)
  })
  it('finds the keys a chord belongs to', () => {
    expect(keysWithChord(0, 'maj').map((k) => `${k.numeral} ${k.key.short}`)).toEqual(['I C', 'IV G', 'V F'])
    expect(keysWithChord(7, 'dom7').map((k) => `${k.numeral} ${k.key.short}`)).toEqual(['V7 C'])
    expect(keysWithChord(0, 'aug')).toEqual([])
  })
  it('reads numerals in a key', () => {
    const inC = (n: string) => chordFromNumeral(n, keyOf(0, 'major')).symbol
    expect(['I', 'V', 'vi', 'IV', 'ii7', 'V7', 'Imaj7'].map(inC)).toEqual(['C', 'G', 'Am', 'F', 'Dm7', 'G7', 'Cmaj7'])
    expect(['i', 'VI', 'V', 'ii°'].map((n) => chordFromNumeral(n, keyOf(9, 'minor')).symbol)).toEqual(['Am', 'F', 'E', 'Bdim'])
    expect(() => chordFromNumeral('H', keyOf(0, 'major'))).toThrow()
  })
})

describe('scale helpers', () => {
  const major = scaleType('major').tones
  it('knows which notes rest and where the others lean', () => {
    expect(homeChord(major).map((t) => t.label)).toEqual(['1', '3', '5'])
    expect(homeChord(scaleType('locrian').tones).map((t) => t.label)).toEqual(['1', 'b3', 'b5'])
    const lean = (label: string) => leanings(major.find((t) => t.label === label)!, major).map((l) => [l.to.label, l.frets])
    expect(lean('5')).toEqual([])
    expect(lean('7')).toEqual([['1', 1]])
    expect(lean('4')).toEqual([['3', -1]])
    expect(lean('2')).toEqual([['1', -2], ['3', 2]])
  })
  it('reads phrases with octave marks', () => {
    expect(phraseNotes("7, 1 b3 1'").map((n) => n.semitones)).toEqual([-1, 0, 3, 12])
  })
  it('places a phrase within reach, on the right notes', () => {
    for (let root = 0; root < 12; root++) {
      const notes = [-5, -1, 0, 4, 7, 12]
      const places = phrasePositions(root, notes)
      const frets = places.map((p) => p.fret)
      expect(Math.min(...frets)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...frets) - Math.min(...frets)).toBeLessThanOrEqual(5)
      places.forEach((p, i) => expect(midiAt(p) - midiAt(places[2]!)).toBe(notes[i]))
    }
  })
  it('starts one-string scales near the nut', () => {
    expect(oneStringStart(0)).toEqual({ string: 1, fret: 3 })
    expect(oneStringStart(4)).toEqual({ string: 0, fret: 0 })
  })
})
