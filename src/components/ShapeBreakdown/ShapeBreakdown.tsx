import {
  STANDARD_TUNING, frequency, hertzText, midiAt, pitchClass, toneColorVar, type SpelledTone, type Voicing,
} from '../../music'

/** One chord shape, string by string: which note each finger plays and what that note is in the chord. */
export function ShapeBreakdown({ voicing, tones }: { voicing: Voicing; tones: readonly SpelledTone[] }) {
  return (
    <div className="table-scroll">
      <table className="worked">
        <thead>
          <tr>
            <th scope="col">String</th>
            <th scope="col">Fret</th>
            <th scope="col">Note</th>
            <th scope="col">In the chord</th>
            <th scope="col">Speed</th>
          </tr>
        </thead>
        <tbody>
          {STANDARD_TUNING.map((s) => {
            const fret = voicing.frets[s.index]!
            const midi = fret === null ? null : midiAt({ string: s.index, fret })
            const tone = midi === null ? undefined : tones.find((t) => t.pc === pitchClass(midi))
            return (
              <tr key={s.index}>
                <th scope="row">{s.name}</th>
                <td>{fret === null ? 'don’t play' : fret === 0 ? 'open' : fret}</td>
                <td style={tone && { color: toneColorVar(tone.label), fontWeight: 700 }}>{tone?.name}</td>
                <td>{tone && (tone.label === '1' ? 'root' : `the ${tone.label}`)}</td>
                <td>{midi !== null && hertzText(frequency(midi))}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
