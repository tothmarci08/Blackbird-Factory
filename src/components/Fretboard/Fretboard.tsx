import { useId } from 'react'
import {
  DOUBLE_INLAY_FRETS,
  INLAY_FRETS,
  STANDARD_TUNING,
  positionKey,
  type FretPosition,
} from '../../music'
import { NUT_X, STRING_GAP, TOP_STRING_Y, VIEW_HEIGHT, VIEW_WIDTH, fretX, hitBox, noteX, stringY } from './geometry'
import './Fretboard.css'

/** A dot drawn on one fret of one string. */
export interface FretMark {
  /** Text inside the dot: a note name ("C#") or an interval ("b3"). */
  label: string
  /** Fill colour, normally an interval colour variable like "var(--interval-root)". */
  color: string
  /** Text colour. Defaults to white. */
  textColor?: string
  /** "strong" is the main point of the picture, "soft" is supporting context, "faint" is only a hint. */
  emphasis?: 'strong' | 'normal' | 'soft' | 'faint'
}

export interface FretboardProps {
  /** Number of frets to draw (15 or 22). */
  frets: number
  /** Dots to draw, keyed by positionKey(): "string-fret". */
  marks: ReadonlyMap<string, FretMark>
  /** Called when a fret is clicked. */
  onPositionClick?: (pos: FretPosition) => void
  /** Describes what the board shows, for screen readers. */
  label: string
}

const RADIUS = { strong: 17, normal: 15, soft: 13, faint: 12 } as const
const OPACITY = { strong: 1, normal: 1, soft: 0.8, faint: 0.4 } as const

/**
 * The guitar neck as an SVG: right-handed, standard tuning, nut on the left,
 * low E string at the bottom (as you see it looking down at your guitar).
 *
 * It only draws what it is given. Pages decide which notes to mark and how.
 */
export function Fretboard({ frets, marks, onPositionClick, label }: FretboardProps) {
  const id = useId()
  const boardTop = TOP_STRING_Y - 16
  const boardHeight = STRING_GAP * 5 + 32
  const boardEnd = fretX(frets, frets) + 4
  const inlayY = TOP_STRING_Y + STRING_GAP * 2.5

  return (
    <svg
      className="fretboard"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--board-wood-top)" />
          <stop offset="1" stopColor="var(--board-wood-bottom)" />
        </linearGradient>
        <linearGradient id={`${id}-fret`} x1="0" x2="1">
          <stop offset="0" stopColor="#8d8f94" />
          <stop offset=".5" stopColor="#eef0f2" />
          <stop offset="1" stopColor="#7a7c80" />
        </linearGradient>
      </defs>

      {/* Wood */}
      <rect x={NUT_X} y={boardTop} width={boardEnd - NUT_X} height={boardHeight} rx={3} fill={`url(#${id}-wood)`} />

      {/* Inlay dots */}
      {INLAY_FRETS.filter((n) => n <= frets).map((n) =>
        DOUBLE_INLAY_FRETS.includes(n) ? (
          [1.5, 3.5].map((k) => (
            <circle key={`${n}-${k}`} cx={noteX(n, frets)} cy={TOP_STRING_Y + STRING_GAP * k} r={7} fill="var(--board-inlay)" opacity={0.75} />
          ))
        ) : (
          <circle key={n} cx={noteX(n, frets)} cy={inlayY} r={7} fill="var(--board-inlay)" opacity={0.75} />
        ),
      )}

      {/* Nut and fret wires */}
      <rect x={NUT_X - 6} y={boardTop} width={8} height={boardHeight} fill="var(--board-nut)" />
      {Array.from({ length: frets }, (_, i) => i + 1).map((n) => (
        <rect key={n} x={fretX(n, frets) - 1.5} y={boardTop} width={3.5} height={boardHeight} fill={`url(#${id}-fret)`} />
      ))}

      {/* Strings, thickest at the bottom */}
      {STANDARD_TUNING.map((s) => (
        <g key={s.index}>
          <line
            x1={NUT_X - 44}
            x2={boardEnd}
            y1={stringY(s.index)}
            y2={stringY(s.index)}
            stroke={s.index < 3 ? 'var(--board-wound-string)' : 'var(--board-plain-string)'}
            strokeWidth={2.8 - s.index * 0.35}
          />
          <text className="fretboard__string-label" x={NUT_X - 58} y={stringY(s.index) + 5} textAnchor="end">
            {s.label}
          </text>
        </g>
      ))}

      {/* Fret numbers */}
      {Array.from({ length: frets + 1 }, (_, n) => (
        <text
          key={n}
          className={INLAY_FRETS.includes(n) ? 'fretboard__fret-number is-inlay' : 'fretboard__fret-number'}
          x={noteX(n, frets)}
          y={VIEW_HEIGHT - 10}
          textAnchor="middle"
        >
          {n}
        </text>
      ))}

      {/* Notes and click targets */}
      {STANDARD_TUNING.map((s) =>
        Array.from({ length: frets + 1 }, (_, fret) => {
          const pos = { string: s.index, fret }
          const key = positionKey(pos)
          const mark = marks.get(key)
          const box = hitBox(s.index, fret, frets)
          return (
            <g key={key}>
              {mark && <Dot mark={mark} x={noteX(fret, frets)} y={stringY(s.index)} />}
              {onPositionClick && (
                <rect
                  className="fretboard__hit"
                  {...box}
                  fill="transparent"
                  onClick={() => onPositionClick(pos)}
                />
              )}
            </g>
          )
        }),
      )}
    </svg>
  )
}

function Dot({ mark, x, y }: { mark: FretMark; x: number; y: number }) {
  const emphasis = mark.emphasis ?? 'normal'
  const r = RADIUS[emphasis]
  return (
    <g opacity={OPACITY[emphasis]} className="fretboard__dot">
      <circle cx={x} cy={y} r={r} fill={mark.color} stroke="#0006" strokeWidth={1} />
      <text
        x={x}
        y={y + 5.5}
        fill={mark.textColor ?? '#fff'}
        fontSize={mark.label.length > 2 ? 12 : RADIUS[emphasis] < 15 ? 13 : 15}
        textAnchor="middle"
      >
        {mark.label}
      </text>
    </g>
  )
}
