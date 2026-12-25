/**
 * Which finger goes where. These are suggestions that follow how guitarists usually play
 * the shapes: the index finger on the lowest fret, and one finger per fret from there.
 */
import type { ScalePosition } from './scales'
import { positionKey } from './tuning'
import { highestFret, type Voicing } from './voicings'

/** 1 is the index finger, 2 the middle, 3 the ring and 4 the little finger. */
export type Finger = 1 | 2 | 3 | 4

export const FINGER_NAMES: Record<Finger, string> = { 1: 'index', 2: 'middle', 3: 'ring', 4: 'little' }

/** A finger laid flat across neighbouring strings, from the lower string number to the higher. */
export interface FlatFinger {
  finger: Finger
  fret: number
  from: number
  to: number
}

export interface Fingering {
  /** Finger per fretted note, keyed by positionKey(). Open strings have none. */
  fingers: ReadonlyMap<string, Finger>
  /** Fingers that press more than one string. */
  flat: readonly FlatFinger[]
}

interface Press {
  fret: number
  strings: number[]
}

/** A way to hold a chord shape. */
export function chordFingering(v: Voicing): Fingering {
  const notes = v.frets
    .flatMap((fret, string) => (fret ? [{ fret, string }] : []))
    .sort((a, b) => a.fret - b.fret || a.string - b.string)

  let presses: Press[] = []
  if (v.barre) presses.push({ fret: v.barre.fret, strings: notes.filter((n) => n.fret === v.barre!.fret).map((n) => n.string) })
  for (const n of notes) if (n.fret !== v.barre?.fret) presses.push({ fret: n.fret, strings: [n.string] })
  // More notes than fingers: one finger flattens over neighbouring strings, on the highest fret where that helps.
  for (let fret = highestFret(v); presses.length > 4 && fret > 0; fret--) presses = joinNeighbours(presses, fret)

  const lowest = presses[0]!.fret
  const fingers = new Map<string, Finger>()
  const flat: FlatFinger[] = []
  let previous = 0
  presses.forEach(({ fret, strings }, i) => {
    // One finger per fret, but never so high that the remaining notes run out of fingers.
    const left = presses.length - 1 - i
    const finger = Math.max(previous + 1, Math.min(fret - lowest + 1, 4 - left)) as Finger
    for (const string of strings) fingers.set(positionKey({ string, fret }), finger)
    if (strings.length > 1) flat.push({ finger, fret, from: strings[0]!, to: strings[strings.length - 1]! })
    previous = finger
  })
  return { fingers, flat }
}

function joinNeighbours(presses: readonly Press[], fret: number): Press[] {
  const joined: Press[] = []
  for (const p of presses) {
    const last = joined[joined.length - 1]
    const isNeighbour = last && last.fret === fret && p.fret === fret && last.strings[last.strings.length - 1] === p.strings[0]! - 1
    if (isNeighbour) last.strings.push(...p.strings)
    else joined.push({ fret: p.fret, strings: [...p.strings] })
  }
  return joined
}

/** Fingers for a scale position, string by string. With three notes per string the hand slides along a little. */
export function scaleFingering(position: ScalePosition): Map<string, Finger> {
  const fingers = new Map<string, Finger>()
  const hasOpenStrings = position.lowest === 0
  const handAt = hasOpenStrings ? 1 : position.lowest
  for (let string = 0; string < 6; string++) {
    const frets = position.positions.filter((p) => p.string === string && p.fret > 0).map((p) => p.fret).sort((a, b) => a - b)
    fingersOnString(frets, handAt).forEach((finger, i) => fingers.set(positionKey({ string, fret: frets[i]! }), finger))
  }
  return fingers
}

function fingersOnString(frets: readonly number[], handAt: number): Finger[] {
  if (frets.length === 0) return []
  const [low, high] = [frets[0]!, frets[frets.length - 1]!]
  // One finger per fret, moving the hand up when the little finger can't reach the top note.
  const hand = Math.max(handAt, high - 3)
  if (hand <= low) return frets.map((f) => (f - hand + 1) as Finger)
  // Five frets on one string is a stretch: index and little finger on the outside, the rest in between.
  return frets.map((f, i) => (i === 0 ? 1 : i === frets.length - 1 ? 4 : f - low >= 3 ? 3 : 2) as Finger)
}
