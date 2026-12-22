import { WAVES_SHOWN, fretMultiplier, meetingPoints, ratioOf } from '../../music'
import './Waves.css'

export interface WaveNote {
  name: string
  /** Half steps above the lowest note. */
  semitones: number
  color: string
}

const WIDTH = 560
const LEFT = 34
const ROW = 56
const HEIGHT = 23
const X_PER_WAVE = (WIDTH - LEFT - 4) / WAVES_SHOWN

function wave(y: number, cycles: number): string {
  const points = Math.ceil(cycles * 16)
  return Array.from({ length: points + 1 }, (_, i) => {
    const t = i / points
    const x = LEFT + t * X_PER_WAVE * WAVES_SHOWN
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y - Math.sin(t * cycles * 2 * Math.PI) * HEIGHT).toFixed(1)}`
  }).join('')
}

/** Speeds of 1.41 have no simple ratio, so a tritone is drawn as the frets really play it. */
function speed(semitones: number): number {
  const { upper, lower } = ratioOf(semitones)
  return semitones % 12 === 6 ? fretMultiplier(semitones) : upper / lower
}

/**
 * Notes as waves over the same stretch of time, lowest at the bottom, with a line
 * wherever they all start together again.
 */
export function Waves({ notes, caption }: { notes: readonly WaveNote[]; caption?: string }) {
  const meetings = meetingPoints(...notes.map((n) => n.semitones))
  const bottom = notes.length * ROW
  return (
    <figure className="waves">
      <svg
        viewBox={`0 0 ${WIDTH} ${bottom + 4}`}
        role="img"
        aria-label={`Waves of ${notes.map((n) => n.name).join(', ')}, all meeting ${meetings.length} times`}
      >
        {[0, ...meetings].map((m) => (
          <line key={m} className="waves__meeting" x1={LEFT + m * X_PER_WAVE} x2={LEFT + m * X_PER_WAVE} y1={2} y2={bottom + 2} />
        ))}
        {notes.map((n, i) => {
          const y = bottom - ROW * (i + 0.5) + 2
          return (
            <g key={i}>
              <path d={wave(y, WAVES_SHOWN * speed(n.semitones))} stroke={n.color} />
              <text x={0} y={y + 6} fill={n.color}>
                {n.name}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption>{caption ?? pairCaption(notes)}</figcaption>
    </figure>
  )
}

function pairCaption([low, high]: readonly WaveNote[]): string {
  const { upper, lower } = ratioOf(high!.semitones)
  const count = meetingPoints(high!.semitones).length
  if (count === 0) {
    return `The waves never start together again in this picture. ${
      high!.semitones === 6
        ? 'No small whole numbers fit their speeds, so there is no short pattern to hear.'
        : `The nearest whole-number match, ${upper} swings against ${lower}, takes too long for your ear to hear a pattern.`
    }`
  }
  return `Each time ${low!.name} swings ${lower === 1 ? 'once' : `${lower} times`}, ${high!.name} swings ${upper} times. Then they start together again (the dashed lines): ${count === 1 ? 'only once' : `${count} times`} in this picture.`
}
