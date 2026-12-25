import { midiAt, pitchClass, toneColorVar, type SpelledTone, type Voicing } from '../../music'

const LEFT = 34
const TOP = 28
const STRING_SPACE = 19
const FRET_SPACE = 23
const FRETS_SHOWN = 4

/**
 * A chord box as you'd find it in a songbook: strings run down, low E on the left.
 * Dots use the interval colours, so you can see which finger holds which note.
 */
export function ChordDiagram({ voicing, tones }: { voicing: Voicing; tones: readonly SpelledTone[] }) {
  const fretted = voicing.frets.filter((f): f is number => !!f)
  const highest = Math.max(...fretted)
  const start = highest <= FRETS_SHOWN ? 1 : Math.min(...fretted)
  const x = (string: number) => LEFT + string * STRING_SPACE
  const y = (fret: number) => TOP + (fret - start + 0.5) * FRET_SPACE
  const right = x(5)
  const bottom = TOP + FRETS_SHOWN * FRET_SPACE
  const colorAt = (string: number, fret: number) => {
    const pc = pitchClass(midiAt({ string, fret }))
    return toneColorVar(tones.find((t) => t.pc === pc)!.label)
  }

  return (
    <svg className="chord-diagram" viewBox="0 0 150 128" aria-hidden="true">
      <g stroke="currentColor" strokeOpacity={0.45}>
        {Array.from({ length: FRETS_SHOWN + 1 }, (_, i) => (
          <line key={`f${i}`} x1={LEFT} x2={right} y1={TOP + i * FRET_SPACE} y2={TOP + i * FRET_SPACE} />
        ))}
        {voicing.frets.map((_, s) => (
          <line key={`s${s}`} x1={x(s)} x2={x(s)} y1={TOP} y2={bottom} />
        ))}
      </g>
      {start === 1 ? (
        <rect x={LEFT - 1} y={TOP - 4} width={right - LEFT + 2} height={5} fill="currentColor" />
      ) : (
        <text x={LEFT - 13} y={y(start) + 5} fontSize={15} fontWeight={700} textAnchor="end" fill="currentColor">
          {start}
        </text>
      )}
      {voicing.barre && (
        <rect
          x={x(voicing.barre.from) - 7}
          y={y(voicing.barre.fret) - 6}
          width={x(voicing.barre.to) - x(voicing.barre.from) + 14}
          height={12}
          rx={6}
          fill="currentColor"
          opacity={0.35}
        />
      )}
      {voicing.frets.map((fret, s) =>
        fret === null ? (
          <text key={s} x={x(s)} y={TOP - 9} fontSize={15} textAnchor="middle" fill="currentColor">
            ×
          </text>
        ) : fret === 0 ? (
          <circle key={s} cx={x(s)} cy={TOP - 14} r={5} fill="none" stroke={colorAt(s, 0)} strokeWidth={2.5} />
        ) : (
          <circle key={s} cx={x(s)} cy={y(fret)} r={8.5} fill={colorAt(s, fret)} />
        ),
      )}
    </svg>
  )
}
