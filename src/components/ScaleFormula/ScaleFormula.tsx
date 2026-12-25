import { spellTones, toneColorVar, toneDegree, tones, type SpelledTone } from '../../music'
import './ScaleFormula.css'

const MAJOR = tones('1 2 3 4 5 6 7')
const MAJOR_WITH_9 = [...MAJOR, ...tones('8 9')]

/**
 * The major scale on the same root, numbered 1 to 7, with the picked notes coloured in.
 * It shows where a formula like "1 b3 5" comes from: b3 is the 3rd note, one fret lower.
 */
export function ScaleFormula({ picked }: { picked: readonly SpelledTone[] }) {
  const major = picked.some((t) => toneDegree(t.label) > 7) ? MAJOR_WITH_9 : MAJOR
  const cells = spellTones(picked[0]!.name, major).flatMap((step): { step: SpelledTone; tone?: SpelledTone }[] => {
    const chosen = picked.filter((t) => toneDegree(t.label) === toneDegree(step.label))
    return chosen.length ? chosen.map((tone) => ({ step, tone })) : [{ step }]
  })
  return (
    <div className="formula" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
      {cells.map(({ step, tone }) => {
        const moved = tone ? tone.semitones - step.semitones : 0
        return (
          <div key={tone?.label ?? step.label} className="formula__cell">
            <span>{step.label}</span>
            <div className={tone ? 'formula__note is-on' : 'formula__note'} style={tone && { background: toneColorVar(tone.label) }}>
              <b>{tone?.name ?? step.name}</b>
            </div>
            <small>{!tone ? 'left out' : moved === 0 ? 'as it is' : `${step.name}, ${Math.abs(moved)} ${moved < 0 ? 'lower' : 'higher'}`}</small>
            <b>{tone?.label}</b>
          </div>
        )
      })}
    </div>
  )
}
