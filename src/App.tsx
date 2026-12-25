import { useEffect } from 'react'
import { GlossaryProvider } from './components/Explained/Explained'
import { Segmented } from './components/Segmented/Segmented'
import { ThemeSwitch } from './components/ThemeSwitch/ThemeSwitch'
import { ExploreProvider, useExplore } from './explore/ExploreContext'
import type { Page } from './explore/selection'
import { ChordsPage } from './pages/chords/ChordsPage'
import { CirclePage } from './pages/circle/CirclePage'
import { IntervalsPage } from './pages/intervals/IntervalsPage'
import { NeckPage } from './pages/neck/NeckPage'
import { ScalesPage } from './pages/scales/ScalesPage'
import { SettingsPage } from './pages/settings/SettingsPage'
import { WordsPage } from './pages/words/WordsPage'
import { SettingsProvider, useSettings } from './settings/SettingsContext'
import './pages/shared/explore.css'
import './App.css'

const PAGES: Record<Page, { title: string; Component: () => React.JSX.Element }> = {
  neck: { title: 'Neck', Component: NeckPage },
  intervals: { title: 'Intervals', Component: IntervalsPage },
  chords: { title: 'Chords', Component: ChordsPage },
  scales: { title: 'Scales', Component: ScalesPage },
  circle: { title: 'Circle of fifths', Component: CirclePage },
  words: { title: 'Words', Component: WordsPage },
  settings: { title: 'Settings', Component: SettingsPage },
}

export function App() {
  return (
    <SettingsProvider>
      <ExploreProvider>
        <GlossaryProvider>
          <Shell />
        </GlossaryProvider>
      </ExploreProvider>
    </SettingsProvider>
  )
}

function Shell() {
  const { selection, hrefTo } = useExplore()
  const { settings, update } = useSettings()
  const { title, Component } = PAGES[selection.page]

  useEffect(() => {
    document.title = `${title} · Guitarmaxx`
  }, [title])

  return (
    <>
      <header className="app-header wrap">
        <h1>Guitarmaxx</h1>
        <nav className="app-nav" aria-label="Main">
          {(Object.keys(PAGES) as Page[]).map((page) => (
            <a key={page} href={hrefTo({ page })} aria-current={page === selection.page ? 'page' : undefined}>
              {PAGES[page].title}
            </a>
          ))}
        </nav>
        <div className="app-header__switches">
          <Segmented
            label="Note labels"
            value={settings.labels}
            onChange={(labels) => update({ labels })}
            options={[
              { value: 'names', label: 'Note names' },
              { value: 'intervals', label: 'Intervals' },
            ]}
          />
          <button type="button" className="sound-switch" aria-pressed={settings.sound} onClick={() => update({ sound: !settings.sound })}>
            Sound {settings.sound ? 'on' : 'off'}
          </button>
          <ThemeSwitch />
        </div>
      </header>
      <main>
        <Component />
      </main>
    </>
  )
}
