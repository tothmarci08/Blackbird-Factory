import type { Accidental, FretCount } from '../music'

/** App-wide settings, saved in the browser so they survive a reload. */
export interface Settings {
  /** Sound is off by default. When on, clicking a note plays it. */
  sound: boolean
  /** Neck length to draw. */
  frets: FretCount
  /** What the dots on the fretboard say. */
  labels: 'names' | 'intervals'
  /** How black-key notes are spelled. */
  accidental: Accidental
  /** Day or night colours. "system" follows the computer until the switch is used. */
  theme: 'system' | 'light' | 'dark'
}

export const DEFAULT_SETTINGS: Settings = {
  sound: false,
  frets: 15,
  labels: 'names',
  accidental: 'sharp',
  theme: 'system',
}

export const SETTINGS_STORAGE_KEY = 'guitarmaxx.settings.v1'

/** Reads saved settings, ignoring anything missing or invalid. */
export function parseSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS
  try {
    const saved = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>
    return {
      sound: typeof saved.sound === 'boolean' ? saved.sound : DEFAULT_SETTINGS.sound,
      frets: saved.frets === 15 || saved.frets === 22 ? saved.frets : DEFAULT_SETTINGS.frets,
      labels: saved.labels === 'names' || saved.labels === 'intervals' ? saved.labels : DEFAULT_SETTINGS.labels,
      accidental: saved.accidental === 'sharp' || saved.accidental === 'flat' ? saved.accidental : DEFAULT_SETTINGS.accidental,
      theme: saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : DEFAULT_SETTINGS.theme,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}
