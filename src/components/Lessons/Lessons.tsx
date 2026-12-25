import { useRef, type ReactNode } from 'react'
import { explainWords } from '../Explained/Explained'
import './Lessons.css'

export interface Lesson {
  title: string
  /** The picture of the idea, full width, before the words. */
  visual?: ReactNode
  /** The explanation. */
  body: ReactNode
  /** The one thing to remember, shown beside the text. */
  short?: ReactNode
  /** Lets the body use the full width, for grids of cards. */
  wide?: boolean
}

/**
 * The explanations under the neck: numbered blocks, each about one idea, in an order where each builds on the last.
 * Music words explain themselves when clicked, once per block, unless the lessons are plain.
 */
export function Lessons({ items, plain }: { items: readonly Lesson[]; plain?: boolean }) {
  const blocks = useRef<(HTMLElement | null)[]>([])
  return (
    <div className="lessons">
      <div className="wrap">
        <nav className="lessons__contents" aria-label="On this page">
          {items.map((l, i) => (
            <button key={l.title} type="button" onClick={() => blocks.current[i]?.scrollIntoView({ behavior: 'smooth' })}>
              <span>{i + 1}</span> {l.title}
            </button>
          ))}
        </nav>
        {items.map((l, i) => {
          const seen = new Set<string>()
          const explain = (node: ReactNode) => (plain ? node : explainWords(node, seen))
          return (
            <section
              key={l.title}
              className="lesson"
              ref={(element) => {
                blocks.current[i] = element
              }}
            >
              <h3>
                <span className="lesson__number">{i + 1}</span>
                {l.title}
              </h3>
              {l.visual && <div className="lesson__visual">{l.visual}</div>}
              <div className={l.short && !l.wide ? 'lesson__columns' : undefined}>
                <div className="lesson__body">{explain(l.body)}</div>
                {l.short && (
                  <aside className="lesson__short">
                    <b>In short</b>
                    <p>{explain(l.short)}</p>
                  </aside>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
