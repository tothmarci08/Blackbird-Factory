import type { ReactNode } from 'react'
import { Explained } from '../../components/Explained/Explained'
import { Segmented } from '../../components/Segmented/Segmented'
import { useSettings } from '../../settings/SettingsContext'
import './SettingsPage.css'

export function SettingsPage() {
  const { settings, update } = useSettings()
  return (
    <article className="wrap settings-page">
      <h2>Settings</h2>
      <p className="mute">Saved in this browser.</p>

      <Row title="Sound" text="When it's on, clicking a note, chord or shape plays it. Off by default, because the guitar in your hands sounds better.">
        <Segmented
          label="Sound"
          value={settings.sound}
          onChange={(sound) => update({ sound })}
          options={[
            { value: false, label: 'Off' },
            { value: true, label: 'On' },
          ]}
        />
      </Row>
      <Row title="Day or night" text="Light or dark background. The small switch at the top does the same. Automatic follows your computer.">
        <Segmented
          label="Day or night"
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={[
            { value: 'system', label: 'Automatic' },
            { value: 'light', label: 'Day' },
            { value: 'dark', label: 'Night' },
          ]}
        />
      </Row>
      <Row title="Dots on the neck" text="Note names tell you what you're playing. Intervals tell you what each note does, counted from the root.">
        <Segmented
          label="Dots on the neck"
          value={settings.labels}
          onChange={(labels) => update({ labels })}
          options={[
            { value: 'names', label: 'Note names' },
            { value: 'intervals', label: 'Intervals' },
          ]}
        />
      </Row>
      <Row title="Neck length" text="15 frets are easier to read from a distance. 22 show the whole neck of most electric guitars.">
        <Segmented
          label="Neck length"
          value={settings.frets}
          onChange={(frets) => update({ frets })}
          options={[
            { value: 15, label: '15 frets' },
            { value: 22, label: '22 frets' },
          ]}
        />
      </Row>
      <Row
        title="Sharps or flats"
        text="C# and Db are the same fret. This decides the name on the Neck page, and wherever both are equally good. Chords, scales and keys otherwise use their correct spelling, so F major always has a Bb."
      >
        <Segmented
          label="Sharps or flats"
          value={settings.accidental}
          onChange={(accidental) => update({ accidental })}
          options={[
            { value: 'sharp', label: 'Sharps (C#)' },
            { value: 'flat', label: 'Flats (Db)' },
          ]}
        />
      </Row>
    </article>
  )
}

function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="settings-page__row">
      <div>
        <h3>{title}</h3>
        <p>
          <Explained>{text}</Explained>
        </p>
      </div>
      {children}
    </section>
  )
}
