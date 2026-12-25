/**
 * What the Explore tools are looking at: the page, root, chord, scale and key mode.
 *
 * It lives in the address (#/chords?root=C&type=min), so the browser's back button works
 * and any page can link straight to a chord or scale. A part the address leaves out keeps
 * its previous value, which is how the root follows you from tool to tool.
 */
import { isChordId, isIntervalLabel, isScaleId, noteName, pitchOfName, type ChordId, type KeyMode, type ScaleId } from '../music'

export const PAGES = ['neck', 'intervals', 'chords', 'scales', 'circle', 'words', 'settings'] as const
export type Page = (typeof PAGES)[number]

export interface Selection {
  page: Page
  /** Pitch class of the root, 0 to 11. */
  root: number
  chord: ChordId
  scale: ScaleId
  mode: KeyMode
  /** An interval label like "b3", for the Intervals page. */
  interval: string
}

export const DEFAULT_SELECTION: Selection = { page: 'neck', root: 0, chord: 'maj', scale: 'major', mode: 'major', interval: '5' }

export const SELECTION_STORAGE_KEY = 'guitarmaxx.explore.v1'

export function parseHash(hash: string, previous: Selection): Selection {
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?')
  if (!PAGES.includes(path as Page)) return previous
  const page = path as Page
  const params = new URLSearchParams(query)
  const next: Selection = { ...previous, page }

  const root = params.get('root')
  if (root && /^[A-G][b#]?$/.test(root)) next.root = pitchOfName(root)
  const type = params.get('type')
  if (page === 'chords' && isChordId(type)) next.chord = type
  if (page === 'scales' && isScaleId(type)) next.scale = type
  if (page === 'circle' && (type === 'major' || type === 'minor')) next.mode = type
  if (page === 'intervals' && type && isIntervalLabel(type)) next.interval = type
  return next
}

export function formatHash(s: Selection): string {
  if (s.page === 'settings' || s.page === 'words') return `#/${s.page}`
  // Flats keep the address readable, because # has its own meaning there.
  const root = `root=${noteName(s.root, 'flat')}`
  const type = { neck: '', intervals: `&type=${encodeURIComponent(s.interval)}`, chords: `&type=${s.chord}`, scales: `&type=${s.scale}`, circle: `&type=${s.mode}` }[s.page]
  return `#/${s.page}?${root}${type}`
}

/** Reads the last selection saved in the browser, ignoring anything invalid. */
export function parseSelection(raw: string | null): Selection {
  return raw?.startsWith('#/') ? parseHash(raw, DEFAULT_SELECTION) : DEFAULT_SELECTION
}
