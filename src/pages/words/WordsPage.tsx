import { Lessons } from '../../components/Lessons/Lessons'
import { useExplore } from '../../explore/ExploreContext'
import { TERMS, TERM_GROUPS } from '../../glossary/terms'
import './WordsPage.css'

/** Every music word in the app, with what it means and where its name comes from. */
export function WordsPage() {
  const { hrefTo } = useExplore()
  return (
    <article>
      <div className="wrap page-top">
        <div className="page-title">
          <h2>Words</h2>
          <p>What every music word in this app means, and why it is called that.</p>
        </div>
        <p className="words-page__hint">
          On the other pages, words with a dotted line under them explain themselves when you click them. Music names come from many centuries
          and languages, so they don't always make sense together. If a name seems odd, that's usually the history and not you.
        </p>
      </div>
      <Lessons
        plain
        items={TERM_GROUPS.map((g) => ({
          title: g.title,
          wide: true,
          body: (
            <dl className="words">
              {TERMS.filter((t) => t.group === g.id).map((t) => (
                <div key={t.id}>
                  <dt>{t.more ? <a href={hrefTo(t.more)}>{t.word}</a> : t.word}</dt>
                  <dd>{t.means}</dd>
                  <dd>
                    <b>Why the name?</b> {t.name}
                  </dd>
                </div>
              ))}
            </dl>
          ),
        }))}
      />
    </article>
  )
}
