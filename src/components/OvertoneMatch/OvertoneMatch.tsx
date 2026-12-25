import { OVERTONES_COMPARED, hertzText, overtoneMatches } from '../../music'
import './OvertoneMatch.css'

interface OvertoneMatchProps {
  low: { name: string; hertz: number; color: string }
  high: { name: string; hertz: number; color: string }
  semitones: number
}

/** The overtones of two notes side by side. Where they land on the same speed, the notes support each other. */
export function OvertoneMatch({ low, high, semitones }: OvertoneMatchProps) {
  const matches = overtoneMatches(semitones)
  const row = (note: OvertoneMatchProps['low'], side: 'low' | 'high') => (
    <>
      <b style={{ color: note.color }}>{note.name}</b>
      {Array.from({ length: OVERTONES_COMPARED }, (_, i) => {
        const match = matches.findIndex((m) => m[side] === i + 1)
        return (
          <div key={i} className={match >= 0 ? 'overtones__cell is-match' : 'overtones__cell'}>
            {hertzText(note.hertz * (i + 1))}
            <small>{match >= 0 ? `match ${match + 1}` : `× ${i + 1}`}</small>
          </div>
        )
      })}
    </>
  )
  return (
    <div className="overtones" style={{ gridTemplateColumns: `36px repeat(${OVERTONES_COMPARED}, minmax(0, 1fr))` }}>
      {row(high, 'high')}
      {row(low, 'low')}
    </div>
  )
}
