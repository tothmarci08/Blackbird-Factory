import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SELECTION_STORAGE_KEY, formatHash, parseHash, parseSelection, type Selection } from './selection'

interface ExploreValue {
  selection: Selection
  /** Changes the root, chord, scale or key on the current page. */
  select: (patch: Partial<Omit<Selection, 'page'>>) => void
  /** The address of a page, for links. Anything not given stays as it is now. */
  hrefTo: (patch: Partial<Selection>) => string
}

const ExploreContext = createContext<ExploreValue | null>(null)

function load(): Selection {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(SELECTION_STORAGE_KEY)
  } catch {
    // No storage: start from the defaults.
  }
  return parseHash(location.hash, parseSelection(saved))
}

export function ExploreProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<Selection>(load)

  useEffect(() => {
    const onHashChange = () => setSelection((s) => parseHash(location.hash, s))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Keep the address in step without adding a history entry for every click on a root.
  useEffect(() => {
    const hash = formatHash(selection)
    if (location.hash !== hash) history.replaceState(null, '', hash)
    try {
      // The words and the settings have no root to remember, and aren't places to start from.
      if (selection.page !== 'settings' && selection.page !== 'words') localStorage.setItem(SELECTION_STORAGE_KEY, hash)
    } catch {
      // No storage: the choice just isn't remembered.
    }
  }, [selection])

  // The braces matter: some browsers return a promise here, and React would take it for a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [selection.page])

  const select = useCallback<ExploreValue['select']>((patch) => setSelection((s) => ({ ...s, ...patch })), [])
  const value = useMemo<ExploreValue>(
    () => ({ selection, select, hrefTo: (patch) => formatHash({ ...selection, ...patch }) }),
    [selection, select],
  )
  return <ExploreContext.Provider value={value}>{children}</ExploreContext.Provider>
}

export function useExplore(): ExploreValue {
  const value = useContext(ExploreContext)
  if (!value) throw new Error('useExplore must be used inside <ExploreProvider>')
  return value
}
