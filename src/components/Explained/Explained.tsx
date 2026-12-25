import {
  Children, Fragment, cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactElement, type ReactNode,
} from 'react'
import { useExplore } from '../../explore/ExploreContext'
import { findTerms, type Term } from '../../glossary/terms'
import './Explained.css'

const GlossaryContext = createContext<((term: Term, word: HTMLElement) => void) | null>(null)

/** Holds the one small window that explains a word. It closes on Escape, a click elsewhere, or scrolling. */
export function GlossaryProvider({ children }: { children: ReactNode }) {
  const { hrefTo } = useExplore()
  const popover = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<{ term: Term; box: DOMRect } | null>(null)

  const show = useCallback((term: Term, word: HTMLElement) => setOpen({ term, box: word.getBoundingClientRect() }), [])

  useEffect(() => {
    const element = popover.current
    if (!open || !element) return
    element.showPopover()
    // Below the word, or above it when there is no room, and never past the edge of the window.
    const { width, height } = element.getBoundingClientRect()
    const left = Math.max(12, Math.min(open.box.left, document.documentElement.clientWidth - width - 12))
    const below = open.box.bottom + 8
    element.style.left = `${left}px`
    element.style.top = `${below + height < innerHeight ? below : Math.max(12, open.box.top - height - 8)}px`

    const close = () => element.hidePopover()
    window.addEventListener('scroll', close, { once: true })
    window.addEventListener('hashchange', close)
    return () => {
      window.removeEventListener('scroll', close)
      window.removeEventListener('hashchange', close)
    }
  }, [open])

  return (
    <GlossaryContext.Provider value={show}>
      {children}
      <div ref={popover} popover="auto" className="word-popover" role="dialog" aria-label={open?.term.word}>
        {open && (
          <>
            <b className="word-popover__word">{open.term.word}</b>
            <p>{open.term.means}</p>
            <p>
              <b>Why the name?</b> {open.term.name}
            </p>
            <p className="word-popover__links">
              {open.term.more && <a href={hrefTo(open.term.more)}>Show me</a>}
              <a href={hrefTo({ page: 'words' })}>All words</a>
            </p>
          </>
        )}
      </div>
    </GlossaryContext.Provider>
  )
}

/** One word that explains itself. For a word in running text, explainWords() does this by itself. */
export function Word({ term, children }: { term: Term; children: string }) {
  const show = useContext(GlossaryContext)
  return (
    <button type="button" className="word" aria-haspopup="dialog" onClick={(e) => show?.(term, e.currentTarget)}>
      {children}
    </button>
  )
}

/** Elements whose text already does something else, or is only a label. */
const LEAVE_ALONE = new Set<unknown>(['a', 'button', 'svg', 'h4', 'label'])

/**
 * Turns the music words in a piece of the page into buttons that explain them, each at its first
 * mention. It looks at text written straight into the page. Components inside look after themselves.
 */
export function explainWords(node: ReactNode, seen: Set<string>): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === 'string') {
      const parts = findTerms(child, seen)
      return parts.some((p) => p.term) ? (
        <>{parts.map((p, i) => (p.term ? <Word key={i} term={p.term}>{p.text}</Word> : p.text))}</>
      ) : (
        child
      )
    }
    if (!isValidElement(child) || LEAVE_ALONE.has(child.type)) return child
    if (typeof child.type !== 'string' && child.type !== Fragment) return child
    const element = child as ReactElement<{ children?: ReactNode }>
    return element.props.children === undefined ? child : cloneElement(element, {}, explainWords(element.props.children, seen))
  })
}

/** Explains the music words in a short text outside the lesson blocks. */
export function Explained({ children }: { children: ReactNode }) {
  return useMemo(() => explainWords(children, new Set()), [children])
}
