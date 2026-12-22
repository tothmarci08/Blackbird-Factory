import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { pluck } from '../sound/synth'
import { SETTINGS_STORAGE_KEY, parseSettings, type Settings } from './settings'

interface SettingsValue {
  settings: Settings
  update: (patch: Partial<Settings>) => void
}

const SettingsContext = createContext<SettingsValue | null>(null)

function load(): Settings {
  try {
    return parseSettings(localStorage.getItem(SETTINGS_STORAGE_KEY))
  } catch {
    return parseSettings(null)
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load)

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Private browsing or full storage: settings just won't persist.
    }
  }, [settings])

  // tokens.css picks the colours from this. Without it, they follow the computer.
  useLayoutEffect(() => {
    if (settings.theme === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = settings.theme
  }, [settings.theme])

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), [])
  const value = useMemo(() => ({ settings, update }), [settings, update])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsValue {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings must be used inside <SettingsProvider>')
  return value
}

/** Returns a function that plays a note, but only when sound is switched on. */
export function useSound() {
  const { settings } = useSettings()
  return useCallback((midi: number) => {
    if (settings.sound) pluck(midi)
  }, [settings.sound])
}

/** Seconds between the strings of a strummed chord. */
const STRUM_GAP = 0.035

/** Like useSound(), for several notes: strummed together, or one after another with a bigger gap. */
export function usePlayNotes() {
  const { settings } = useSettings()
  return useCallback((midis: readonly number[], gap: number = STRUM_GAP) => {
    if (settings.sound) midis.forEach((midi, i) => pluck(midi, i * gap, gap === STRUM_GAP ? 0.26 : 0.35))
  }, [settings.sound])
}
