import { WAVES_SHOWN, meetingPoints, ratioOf } from '../../music'
import './WavePair.css'

interface WavePairProps {
  lowName: string
  highName: string
  semitones: number
  lowColor: string
  highColor: string
}

const WIDTH = 560
const LEFT = 34
const HEIGHT = 25
const HIGH_Y = 32
const LOW_Y = 90
const X_PER_WAVE = (WIDTH - LEFT - 4) / WAVES_SHOWN

function wave(y: number, cycles: number): string {
  const points = Math.ceil(cycles * 16)
  return Array.from({ length: points + 1 }, (_, i) => {
    const t = i / points
    const x = LEFT + t * X_PER_WAVE * WAVES_SHOWN
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y - Math.sin(t * cycles * 2 * Math.PI) * HEIGHT).toFixed(1)}`
  }).join('')
}

/** Two notes as waves over the same stretch of time, with a line wherever they start together again. */
export function WavePair({ lowName, highName, semitones, lowColor, highColor }: WavePairProps) {
  const { upper, lower } = ratioOf(semitones)
  const meetings = meetingPoints(semitones)
  return (
    <figure className="waves">
      <svg viewBox={`0 0 ${WIDTH} 122`} role="img" aria-label={`Waves of ${lowName} and ${highName}, meeting ${meetings.length} times`}>
        {[0, ...meetings].map((m) => (
          <line key={m} className="waves__meeting" x1={LEFT + m * X_PER_WAVE} x2={LEFT + m * X_PER_WAVE} y1={2} y2={120} />
        ))}
        <path d={wave(HIGH_Y, (WAVES_SHOWN * upper) / lower)} stroke={highColor} />
        <path d={wave(LOW_Y, WAVES_SHOWN)} stroke={lowColor} />
        <text x={0} y={HIGH_Y + 6} fill={highColor}>{highName}</text>
        <text x={0} y={LOW_Y + 6} fill={lowColor}>{lowName}</text>
      </svg>
      <figcaption>
        {meetings.length > 0
          ? `Each time ${lowName} swings ${lower === 1 ? 'once' : `${lower} times`}, ${highName} swings ${upper} times. Then they start together again (the dashed lines): ${meetings.length === 1 ? 'only once' : `${meetings.length} times`} in this picture.`
          : `The waves never start together again in this picture. The nearest whole-number match, ${upper} swings against ${lower}, takes too long for your ear to hear a pattern.`}
      </figcaption>
    </figure>
  )
}
