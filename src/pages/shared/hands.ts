import type { Hand } from '../../components/Fretboard'
import {
  FINGER_NAMES, chordFingering, scaleFingering, scalePositionKeys, voicingKeys, voicingText, type ScalePosition, type Voicing,
} from '../../music'

/** What the hand does for a chord shape, for drawing on the neck. */
export function chordHand(v: Voicing): Hand {
  const { fingers, flat } = chordFingering(v)
  return { held: voicingKeys(v), fingers, flat, muted: v.frets.flatMap((f, string) => (f === null ? [string] : [])) }
}

/** What the hand does for a scale position. */
export function scaleHand(p: ScalePosition): Hand {
  return { held: scalePositionKeys(p), fingers: scaleFingering(p), flat: [], muted: [] }
}

/** How to read the drawing: only the signs that really are in this shape. */
export function holdText(v: Voicing): string {
  const { flat } = chordFingering(v)
  const muted = v.frets.includes(null)
  return [
    `${voicingText(v)}, from low E to high e.`,
    'The small numbers are fingers: 1 index, 2 middle, 3 ring, 4 little.',
    ...flat.map((f) => `The bar is your ${FINGER_NAMES[f.finger]} finger, flat across fret ${f.fret}.`),
    ...(v.open ? ['A ring without a number is an open string.'] : []),
    ...(muted ? ['Don’t play the strings with ×.'] : []),
  ].join(' ')
}

/** "open strings" or "fret 3", to tell shapes of the same family apart. */
export function placeText(v: Voicing): string {
  return v.open ? 'open' : `fret ${Math.min(...v.frets.filter((f) => f !== null))}`
}
