import { useEffect, useState } from 'react'
import { useSettings } from '../../settings/SettingsContext'
import './ThemeSwitch.css'

const DARK = '(prefers-color-scheme: dark)'

/** The small sun and moon switch in the header. */
export function ThemeSwitch() {
  const { settings, update } = useSettings()
  const [systemIsDark, setSystemIsDark] = useState(() => matchMedia(DARK).matches)

  useEffect(() => {
    const query = matchMedia(DARK)
    const onChange = () => setSystemIsDark(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const isDark = settings.theme === 'system' ? systemIsDark : settings.theme === 'dark'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Night mode"
      title={isDark ? 'Switch to day' : 'Switch to night'}
      className="theme-switch"
      onClick={() => update({ theme: isDark ? 'light' : 'dark' })}
    >
      <span className="theme-switch__knob">
        <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
          {isDark ? (
            <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor" />
          ) : (
            <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="4.5" fill="currentColor" />
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </g>
          )}
        </svg>
      </span>
    </button>
  )
}
