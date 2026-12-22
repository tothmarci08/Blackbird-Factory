import { CIRCLE, circleIndex, keyOf, relativeKey, type Accidental, type Key, type KeyMode } from '../../music'
import './CircleOfFifths.css'

interface CircleOfFifthsProps {
  root: number
  mode: KeyMode
  accidental: Accidental
  onPick: (root: number, mode: KeyMode) => void
}

const CENTER = 200
const OUTER = 194
const MIDDLE = 132
const INNER = 80

function point(radius: number, angle: number): [number, number] {
  return [CENTER + radius * Math.sin(angle), CENTER - radius * Math.cos(angle)]
}

function slice(inner: number, outer: number, index: number): string {
  const from = ((index - 0.5) * Math.PI) / 6
  const to = ((index + 0.5) * Math.PI) / 6
  const p = (r: number, a: number) => point(r, a).map((n) => n.toFixed(2)).join(' ')
  return `M${p(outer, from)}A${outer} ${outer} 0 0 1 ${p(outer, to)}L${p(inner, to)}A${inner} ${inner} 0 0 0 ${p(inner, from)}Z`
}

/** The circle of fifths: major keys on the outer ring, their relative minors on the inner one. */
export function CircleOfFifths({ root, mode, accidental, onPick }: CircleOfFifthsProps) {
  const selected = circleIndex(root, mode)
  const current = keyOf(root, mode, accidental)
  const count = current.accidentals.length
  const sign = current.accidentals[0]?.includes('#') ? 'sharp' : 'flat'

  return (
    <svg className="circle" viewBox="0 0 400 400" role="group" aria-label="Circle of fifths">
      {CIRCLE.map((majorRoot, i) => {
        const major = keyOf(majorRoot, 'major', accidental)
        const distance = Math.min((i - selected + 12) % 12, (selected - i + 12) % 12)
        return [major, relativeKey(majorRoot, 'major', accidental)].map((key: Key) => {
          const isMajor = key.mode === 'major'
          const [inner, outer] = isMajor ? [MIDDLE, OUTER] : [INNER, MIDDLE]
          const [x, y] = point((inner + outer) / 2, (i * Math.PI) / 6)
          const state = distance === 0 && key.mode === mode ? 'is-selected' : distance <= 1 ? 'is-near' : ''
          const pick = () => onPick(key.root, key.mode)
          return (
            <g
              key={key.name}
              className={`circle__key ${state}`}
              role="button"
              tabIndex={0}
              aria-label={key.name}
              aria-pressed={state === 'is-selected'}
              onClick={pick}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return
                e.preventDefault()
                pick()
              }}
            >
              <path d={slice(inner, outer, i)} />
              <text x={x} y={y + (isMajor ? 8 : 6)} fontSize={isMajor ? 24 : 17} textAnchor="middle">
                {key.short}
              </text>
            </g>
          )
        })
      })}
      <text className="circle__center" x={CENTER} y={CENTER - 2} fontSize={30} textAnchor="middle">
        {current.short}
      </text>
      <text className="circle__signature" x={CENTER} y={CENTER + 24} fontSize={16} textAnchor="middle">
        {count === 0 ? 'no ♯ or ♭' : `${count} ${sign}${count === 1 ? '' : 's'}`}
      </text>
    </svg>
  )
}
