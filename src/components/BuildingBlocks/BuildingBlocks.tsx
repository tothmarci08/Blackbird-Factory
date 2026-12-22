import { fretCount, gapName, hertzText, toneColorVar, toneHertz, toneName, type SpelledTone } from '../../music'
import './BuildingBlocks.css'

interface BuildingBlocksProps {
  tones: readonly SpelledTone[]
  /** "chord" names each gap as an interval, "scale" as a whole or half step and ends on the next root. */
  kind: 'chord' | 'scale'
  /** Pitch class of the root, to show how fast each note swings. */
  root: number
}

const STEP_NAMES: Record<number, string> = { 1: 'half step', 2: 'whole step' }

/** The notes as coloured circles, with the distance between each pair of neighbours. */
export function BuildingBlocks({ tones, kind, root }: BuildingBlocksProps) {
  const octave = { ...tones[0]!, semitones: 12 }
  const list = kind === 'scale' ? [...tones, octave] : tones
  return (
    <ol className={`blocks blocks--${kind}`}>
      {list.map((t, i) => {
        const previous = list[i - 1]
        const gap = previous && t.semitones - previous.semitones
        return (
          <li key={i} className="blocks__item">
            {gap !== undefined && (
              <div className="blocks__gap">
                <b>{fretCount(gap)}</b>
                <span className="blocks__line" />
                <span>{kind === 'scale' ? (STEP_NAMES[gap] ?? gapName(gap)) : gapName(gap)}</span>
              </div>
            )}
            <div className="blocks__tone">
              <div className="blocks__circle" style={{ background: toneColorVar(t.label) }}>
                <b>{t.name}</b>
                <small>{t.label}</small>
              </div>
              {kind === 'chord' && <span>{toneName(t.label)}</span>}
              <span>{hertzText(toneHertz(root, t.semitones))}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
