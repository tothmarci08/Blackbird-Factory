import { hertzText, spellTones, toneHertz, tones } from '../../music'

/**
 * Fills a text with the real notes of the chosen root, so explanations never stay abstract.
 * "{b3}" becomes the note name and "{b3:hz}" its speed: "Eb" and "156 Hz" for C.
 */
export function fillText(text: string, rootName: string, root: number): string {
  const filled = text.replace(/\{([b#]*\d+)(:hz)?\}/g, (_, label: string, hz?: string) => {
    const [tone] = spellTones(rootName, tones(label))
    return hz ? hertzText(toneHertz(root, tone!.semitones)) : tone!.name
  })
  // "a {3}" can turn into "a E", which has to be "an E". The letter F is said "eff", so it needs one too.
  return filled.replace(/\b([Aa]) (?=[AEF][b#]?\b)/g, '$1n ')
}
