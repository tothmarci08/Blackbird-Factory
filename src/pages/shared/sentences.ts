import { diffTones, fretCount, spellTones, type SpelledTone, type Tone } from '../../music'

/** "C, E and G" */
export function listWords(words: readonly string[]): string {
  if (words.length < 2) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}

/** How to turn one chord or scale into another on the same root: "E moves down 1 fret to Eb." */
export function changeSentence(from: readonly Tone[], to: readonly SpelledTone[]): string {
  const root = to[0]!.name
  const nameOf = (t: Tone) => spellTones(root, [t])[0]!.name
  const { moved, added, removed } = diffTones(from, to)
  const parts = [
    ...moved.map(({ from: a, to: b }) => {
      const distance = b.semitones - a.semitones
      return `the ${a.label} moves ${distance < 0 ? 'down' : 'up'} ${fretCount(Math.abs(distance))}, from ${nameOf(a)} to ${nameOf(b)}`
    }),
    ...(added.length ? [`add ${listWords(added.map((t) => `${nameOf(t)} (the ${t.label})`))}`] : []),
    ...(removed.length ? [`leave out ${listWords(removed.map((t) => `${nameOf(t)} (the ${t.label})`))}`] : []),
  ]
  const text = listWords(parts)
  return `${text[0]!.toUpperCase()}${text.slice(1)}.`
}
