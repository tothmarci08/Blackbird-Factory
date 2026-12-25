/**
 * Voicings: where to put your fingers.
 *
 * Every shape starts from an open chord (E, A, D, C or G) and slides up the neck until
 * its root lands on the right note. The nut moves with it, so open strings become a
 * barre. That is the CAGED idea, and it is why an F barre chord is an E chord moved up.
 */
import { chordType, type ChordId } from './chords'
import { pitchClass } from './notes'
import { STANDARD_TUNING, positionKey, type FretPosition } from './tuning'

export type ShapeFamily = 'E' | 'A' | 'D' | 'C' | 'G'

interface Template {
  family: ShapeFamily
  /** One character per string from low E to high e: a fret number, or x for a string you don't play. */
  frets: string
  /** True when the shape only works with open strings. */
  openOnly?: boolean
  /** True for a shape that players seldom choose first, even where it uses open strings. */
  rare?: boolean
}

export interface Voicing {
  family: ShapeFamily
  /** Fret per string from low E to high e. null means don't play that string. */
  frets: readonly (number | null)[]
  /** True when at least one open string rings. */
  open: boolean
  rare?: boolean
  /** The finger laid flat across several strings, if the shape needs one. */
  barre?: { fret: number; from: number; to: number }
}

const shape = (family: ShapeFamily, frets: string): Template => ({ family, frets })
const open = (family: ShapeFamily, frets: string): Template => ({ family, frets, openOnly: true })

const TEMPLATES: Record<ChordId, readonly Template[]> = {
  maj: [shape('E', '022100'), shape('A', 'x02220'), shape('D', 'xx0232'), shape('C', 'x32010'), open('G', '320003')],
  min: [shape('E', '022000'), shape('A', 'x02210'), shape('D', 'xx0231'), { ...shape('C', 'x3101x'), rare: true }],
  dim: [shape('E', '0120xx'), shape('A', 'x0121x'), shape('D', 'xx0131')],
  aug: [shape('E', '0x211x'), shape('A', 'x03221'), shape('D', 'xx0332'), shape('C', 'x3211x')],
  sus2: [open('E', '024400'), shape('A', 'x02200'), shape('D', 'xx0230'), open('C', 'x30013'), open('G', '300233')],
  sus4: [shape('E', '022200'), shape('A', 'x02230'), shape('D', 'xx0233'), open('C', 'x33011'), open('G', '330013')],
  p5: [shape('E', '022xxx'), shape('A', 'x022xx'), shape('D', 'xx023x')],
  dom7: [
    shape('E', '020100'), shape('A', 'x02020'), shape('D', 'xx0212'),
    open('C', 'x32310'), open('C', 'x21202'), shape('C', 'x3231x'), open('G', '320001'),
  ],
  maj7: [shape('E', '021100'), shape('A', 'x02120'), shape('D', 'xx0222'), shape('C', 'x32000'), open('G', '320002')],
  min7: [shape('E', '020000'), shape('A', 'x02010'), shape('D', 'xx0211'), shape('C', 'x3131x')],
  m7b5: [shape('E', '1x110x'), shape('A', 'x0101x'), shape('D', 'xx0111')],
  dim7: [shape('E', '1x010x'), shape('A', 'x1202x'), shape('D', 'xx0101')],
  add9: [
    open('E', '024100'), shape('E', '0x2102'), open('A', 'x02420'), shape('C', 'x32030'), open('G', '320203'),
  ],
  six: [
    open('E', '022120'), shape('E', '3x243x'), shape('A', 'x02222'), shape('D', 'xx0202'), open('C', 'x32210'), open('G', '320000'),
  ],
  m6: [shape('E', '022020'), open('A', 'x02212'), shape('C', 'x31213'), shape('D', 'xx0201')],
  dom9: [{ ...shape('E', '020102'), rare: true }, open('A', 'x02423'), shape('C', 'x32333'), open('G', '300001')],
}

/** Playable shapes for a chord, from the nut up, that fit on a neck with this many frets. */
export function findVoicings(root: number, id: ChordId, totalFrets: number): Voicing[] {
  const found = new Map<string, Voicing>()
  for (const template of TEMPLATES[id]) {
    const base = [...template.frets].map((c) => (c === 'x' ? null : Number(c)))
    const bass = base.findIndex((f) => f !== null)
    const openRoot = STANDARD_TUNING[bass]!.open + base[bass]!
    const lowest = Math.min(...base.filter((f) => f !== null))

    // Slide by 0 to 11 frets to reach the root, or down if the shape has room below it.
    let slide: number = pitchClass(root - openRoot)
    if (slide - 12 + lowest >= 0) slide -= 12
    const frets = base.map((f) => (f === null ? null : f + slide))
    const played = frets.filter((f) => f !== null)
    const isOpen = played.includes(0)
    if (template.openOnly && slide !== 0) continue
    if (Math.max(...played) > totalFrets) continue

    // Two templates of one family can land on the same root. Keep the first.
    const key = `${template.family}-${frets[bass]}`
    if (found.has(key)) continue
    found.set(key, { family: template.family, frets, open: isOpen, rare: template.rare, barre: findBarre(base, frets, slide) })
  }
  return [...found.values()].sort((a, b) => lowestFret(a) - lowestFret(b) || highestFret(a) - highestFret(b))
}

/**
 * The shape most players would pick first, as an index into findVoicings(): one with open
 * strings if there is one, then the lowest barre chord from the E or A shape, then the lowest shape.
 */
export function commonVoicing(voicings: readonly Voicing[]): number {
  const wishes: ((v: Voicing) => boolean)[] = [(v) => v.open, (v) => v.family === 'E' || v.family === 'A', () => true]
  const found = wishes.map((wish) => voicings.findIndex((v) => !v.rare && wish(v))).find((i) => i >= 0)
  return found ?? 0
}

function findBarre(base: readonly (number | null)[], frets: readonly (number | null)[], slide: number): Voicing['barre'] {
  const fretted = frets.filter((f) => f !== null && f > 0)
  const lowest = Math.min(...(fretted as number[]))
  const atLowest = frets.flatMap((f, string) => (f === lowest ? [string] : []))
  const openStrings = base.filter((f) => f === 0).length
  const needsBarre = !frets.includes(0) && atLowest.length > 1 && ((slide > 0 && openStrings > 1) || fretted.length > 4)
  return needsBarre ? { fret: lowest, from: atLowest[0]!, to: atLowest[atLowest.length - 1]! } : undefined
}

/** The lowest fret used, counting open strings as 0. */
export function lowestFret(v: Voicing): number {
  return Math.min(...v.frets.filter((f) => f !== null))
}

export function highestFret(v: Voicing): number {
  return Math.max(...v.frets.filter((f) => f !== null))
}

export function voicingPositions(v: Voicing): FretPosition[] {
  return v.frets.flatMap((fret, string) => (fret === null ? [] : [{ string, fret }]))
}

export function voicingKeys(v: Voicing): Set<string> {
  return new Set(voicingPositions(v).map(positionKey))
}

/** The way guitarists write a shape: "x 3 2 0 1 0", low E string first. */
export function voicingText(v: Voicing): string {
  return v.frets.map((f) => f ?? 'x').join(' ')
}

/** The half steps above the root that a chord can leave out: the 5th, once it has four notes. */
export function optionalSemitones(id: ChordId): number[] {
  return chordType(id).tones.length > 3 ? [7] : []
}
