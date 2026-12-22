import { chordMove, fretCount, type SpelledTone } from '../../music'
import { listWords } from '../../pages/shared/sentences'

export interface NamedChord {
  symbol: string
  tones: readonly SpelledTone[]
}

/** Puts one chord change into words: which notes stay, and where the others go. */
export function changeText(from: NamedChord, to: NamedChord): string {
  const { kept, moves } = chordMove(from.tones, to.tones)
  const stays = kept.length
    ? `${listWords(kept.map((t) => t.name))} ${kept.length === 1 ? 'stays' : 'stay'}. `
    : 'No note stays. '
  const moved = moves.map((m) => `${m.from.name} goes ${m.frets > 0 ? 'up' : 'down'} ${fretCount(Math.abs(m.frets))} to ${m.to.name}`)
  return stays + (moved.length ? `${listWords(moved)}.` : from.tones.length > to.tones.length ? 'The rest drops out.' : '')
}

/** Every different chord change in a progression, explained note by note. */
export function ChangeList({ chords, loops }: { chords: readonly NamedChord[]; loops?: boolean }) {
  const pairs = new Map<string, [NamedChord, NamedChord]>()
  chords.forEach((from, i) => {
    const to = chords[i + 1] ?? (loops ? chords[0] : undefined)
    if (to && to.symbol !== from.symbol) pairs.set(`${from.symbol} → ${to.symbol}`, [from, to])
  })
  return (
    <table className="worked">
      <tbody>
        {[...pairs].map(([name, [from, to]]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{changeText(from, to)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
