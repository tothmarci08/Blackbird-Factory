import type { FretMark } from '../../components/Fretboard'
import {
  STANDARD_TUNING,
  noteNameBoth,
  pitchClassAt,
  positionKey,
  toneColorVar,
  toneName,
  type SpelledTone,
} from '../../music'
import type { Settings } from '../../settings/settings'

interface ToneMarkOptions {
  tones: readonly SpelledTone[]
  frets: number
  labels: Settings['labels']
  /** When given, only these positions stand out. The other tones stay visible but faint. */
  focus?: ReadonlySet<string>
}

/** Marks every place on the neck where one of the tones sounds, in its interval colour. */
export function toneMarks({ tones, frets, labels, focus }: ToneMarkOptions): Map<string, FretMark> {
  const byPitch = new Map(tones.map((t) => [t.pc, t]))
  const marks = new Map<string, FretMark>()
  for (const s of STANDARD_TUNING) {
    for (let fret = 0; fret <= frets; fret++) {
      const pos = { string: s.index, fret }
      const tone = byPitch.get(pitchClassAt(pos))
      if (!tone) continue
      const key = positionKey(pos)
      marks.set(key, {
        label: labels === 'intervals' ? tone.label : tone.name,
        color: toneColorVar(tone.label),
        emphasis: focus && !focus.has(key) ? 'faint' : tone.label === '1' ? 'strong' : 'normal',
      })
    }
  }
  return marks
}

/**
 * A chord lit up inside its scale. The chord's notes are coloured from the chord's own
 * root. The rest of the scale is drawn as plain grey dots, without interval labels,
 * because those would be counted from a different root.
 */
export function chordInScaleMarks(
  scale: readonly SpelledTone[],
  chord: readonly SpelledTone[],
  o: Omit<ToneMarkOptions, 'tones'>,
): Map<string, FretMark> {
  const marks = toneMarks({ ...o, tones: scale, focus: undefined })
  for (const [key, mark] of marks) {
    marks.set(key, {
      ...mark,
      label: o.labels === 'names' ? mark.label : '',
      color: 'var(--board-note-neutral)',
      textColor: 'var(--board-note-neutral-ink)',
      emphasis: 'soft',
    })
  }
  for (const [key, mark] of toneMarks({ ...o, tones: chord })) marks.set(key, mark)
  return marks
}

/** What a clicked note is, seen from the chord or scale on the board. */
export function describeNote(pc: number, tones: readonly SpelledTone[], what: string): string {
  const tone = tones.find((t) => t.pc === pc)
  if (!tone) return `${noteNameBoth(pc)} isn't part of ${what}.`
  return tone.label === '1' ? `${tone.name} is the root of ${what}.` : `${tone.name} is the ${toneName(tone.label)} of ${what}.`
}
