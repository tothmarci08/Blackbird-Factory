import { useSettings } from '../../settings/SettingsContext'
import type { Settings } from '../../settings/settings'
import './SettingsBar.css'

interface Option<T> {
  value: T
  label: string
}

function Segmented<T extends string | number | boolean>(props: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="seg" role="group" aria-label={props.label}>
      {props.options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === props.value} onClick={() => props.onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** The app-wide switches: sound, labels, neck length and sharps or flats. */
export function SettingsBar() {
  const { settings, update } = useSettings()
  const set = <K extends keyof Settings>(key: K) => (value: Settings[K]) => update({ [key]: value } as Partial<Settings>)

  return (
    <div className="settings-bar">
      <Segmented
        label="Sound"
        value={settings.sound}
        onChange={set('sound')}
        options={[
          { value: false, label: 'Sound off' },
          { value: true, label: 'Sound on' },
        ]}
      />
      <Segmented
        label="Note labels"
        value={settings.labels}
        onChange={set('labels')}
        options={[
          { value: 'names', label: 'Note names' },
          { value: 'intervals', label: 'Intervals' },
        ]}
      />
      <Segmented
        label="Neck length"
        value={settings.frets}
        onChange={set('frets')}
        options={[
          { value: 15, label: '15 frets' },
          { value: 22, label: '22 frets' },
        ]}
      />
      <Segmented
        label="Sharps or flats"
        value={settings.accidental}
        onChange={set('accidental')}
        options={[
          { value: 'sharp', label: 'C♯' },
          { value: 'flat', label: 'D♭' },
        ]}
      />
    </div>
  )
}
