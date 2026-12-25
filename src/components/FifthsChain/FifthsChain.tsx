import { fifthsFromRoot, noteName, pitchClass, toneColorVar, type SpelledTone } from '../../music'
import './FifthsChain.css'

interface FifthsChainProps {
  /** The scale, starting with its root. */
  tones: readonly SpelledTone[]
  /** Another scale to compare with. Then shared notes are plain, and only the difference is marked. */
  next?: readonly SpelledTone[]
}

/** All notes laid out in steps of a 5th around the root. Scales turn out to be neighbours in this row. */
export function FifthsChain({ tones, next }: FifthsChainProps) {
  const root = tones[0]!
  const accidental = tones.some((t) => t.name.slice(1).includes('b')) ? 'flat' : 'sharp'
  const byPlace = new Map(tones.map((t) => [fifthsFromRoot(t.label), t]))
  // The new scale's own places, moved to where its root sits in this row.
  const shift = next ? pitchClass((next[0]!.pc - root.pc) * 7) : 0
  const nextByPlace = new Map((next ?? []).map((t) => [fifthsFromRoot(t.label) + (shift > 6 ? shift - 12 : shift), t]))

  return (
    <div className="chain" role="img" aria-label={`${tones.map((t) => t.name).join(' ')} in a row of 5ths`}>
      {Array.from({ length: 13 }, (_, i) => {
        const place = i - 6
        const tone = byPlace.get(place)
        const incoming = nextByPlace.get(place)
        const state = next
          ? tone && incoming ? 'is-kept' : tone ? 'is-gone' : incoming ? 'is-new' : ''
          : tone ? 'is-on' : ''
        return (
          <div
            key={place}
            className={`chain__cell ${state} ${place === 0 ? 'is-root' : ''}`}
            style={!next && tone ? { background: toneColorVar(tone.label) } : undefined}
          >
            <b>{tone?.name ?? incoming?.name ?? noteName(pitchClass(root.pc + place * 7), accidental)}</b>
            <small>{next ? (state === 'is-gone' ? 'leaves' : state === 'is-new' ? 'joins' : '') : tone?.label}</small>
          </div>
        )
      })}
    </div>
  )
}
