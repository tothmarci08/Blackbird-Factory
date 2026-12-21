import { SettingsBar } from './components/SettingsBar/SettingsBar'
import { NeckPage } from './pages/neck/NeckPage'
import { SettingsProvider } from './settings/SettingsContext'
import './App.css'

export function App() {
  return (
    <SettingsProvider>
      <header className="app-header wrap">
        <div>
          <h1>Guitarmaxx</h1>
          <p className="app-header__sub">See it on the neck, understand why, then play it.</p>
        </div>
        <SettingsBar />
      </header>
      <main>
        <NeckPage />
      </main>
    </SettingsProvider>
  )
}
