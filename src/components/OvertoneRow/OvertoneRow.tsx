import { hertzText, overtones } from '../../music'

const SPEEDS = ['the whole string', '2 × as fast', '3 × as fast', '4 × as fast', '5 × as fast', '6 × as fast']
const COLORS = ['root', 'root', 'fifth', 'root', 'third', 'fifth']

/** The quiet higher notes inside one string, which together spell a major chord. */
export function OvertoneRow({ rootName, root }: { rootName: string; root: number }) {
  return (
    <div className="card-row" style={{ gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', maxWidth: 900 }}>
      {overtones(rootName, root).map((o, i) => (
        <div key={o.multiple} className="card">
          <b style={{ color: `var(--interval-${COLORS[i]})` }}>{o.name}</b>
          <small>{hertzText(o.hertz)}</small>
          <small>{SPEEDS[i]}</small>
        </div>
      ))}
    </div>
  )
}
