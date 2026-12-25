import { noteName, pitchClass, toneColorVar, type SpelledTone } from '../../music'
import './NoteRuler.css'

interface NoteRulerProps {
  tones: readonly SpelledTone[]
  /** Adds the speed of every note under its fret number. */
  hertzOf?: (semitones: number) => number
}

/** Every note from the root upwards, one cell per fret, with the chosen ones coloured in. */
export function NoteRuler({ tones, hertzOf }: NoteRulerProps) {
  const root = tones[0]!
  const last = Math.max(12, tones[tones.length - 1]!.semitones)
  const accidental = tones.some((t) => t.name.slice(1).includes('b')) ? 'flat' : 'sharp'
  return (
    <div className="ruler" style={{ gridTemplateColumns: `repeat(${last + 1}, minmax(0, 1fr))` }}>
      {Array.from({ length: last + 1 }, (_, i) => {
        const tone = tones.find((t) => t.semitones === i) ?? (i === 12 ? root : undefined)
        return (
          <div key={i} className="ruler__cell">
            <div
              className={tone ? 'ruler__note is-on' : 'ruler__note'}
              style={tone && { background: toneColorVar(tone.label) }}
            >
              {tone?.name ?? noteName(pitchClass(root.pc + i), accidental)}
            </div>
            <span>{i}</span>
            {hertzOf && <small>{Math.round(hertzOf(i))} Hz</small>}
          </div>
        )
      })}
    </div>
  )
}
