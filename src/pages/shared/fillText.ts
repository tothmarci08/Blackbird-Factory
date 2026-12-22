import { hertzText, spellTones, toneHertz, tones } from '../../music'

/**
 * Fills a text with the real notes of the chosen root, so explanations never stay abstract.
 * "{b3}" becomes the note name and "{b3:hz}" its speed: "Eb" and "156 Hz" for C.
 */
export function fillText(text: string, rootName: string, root: number): string {
  return text.replace(/\{([b#]*\d+)(:hz)?\}/g, (_, label: string, hz?: string) => {
    const [tone] = spellTones(rootName, tones(label))
    return hz ? hertzText(toneHertz(root, tone!.semitones)) : tone!.name
  })
}
