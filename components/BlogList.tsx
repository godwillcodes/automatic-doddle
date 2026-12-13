import Link from 'next/link'

import { PILLAR_SLUGS, PILLAR_STAGES } from '@/lib/mpesa-pillar'
import { notes } from '@/lib/person'
import type { PostSummary } from '@/lib/sanity/types'
import { lockAndMercer } from '@/lib/site'

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Nairobi',
  })
}

const yearOf = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { year: 'numeric', timeZone: 'Africa/Nairobi' })

/** Which card illustration suits a subject. Illustration only, never data. */
function artFor(category: string) {
  if (/money|payment/i.test(category)) return 'pulse'
  if (/trust/i.test(category)) return 'ring'
  if (/product/i.test(category)) return 'broadcast'
  return 'sparse'
}

const two = (n: number) => String(n).padStart(2, '0')

/**
 * The writing archive in the Live Signal design.
 *
 * Order: the newest piece as a feature, the M-Pesa collection as a band
 * (nearly half the archive, and the pillar is the page a searcher wants),
 * then every piece by year, newest first. The archive has to be
 * chronological: a date on every row reads as a sorting mistake otherwise.
 * The page sorts before passing posts in; this sorts again defensively.
 */
export default function BlogList({ posts }: { posts: PostSummary[] }) {
  const total = posts.length
  const chronological = [...posts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )
  const [lead] = chronological

  // Subjects, largest first, for the header strip.
  const counts = new Map<string, number>()
  for (const p of posts) counts.set(p.category.title, (counts.get(p.category.title) ?? 0) + 1)
  const subjects = [...counts.entries()].sort((a, b) => b[1] - a[1])

  const years = new Map<string, PostSummary[]>()
  for (const p of chronological) {
    const y = yearOf(p.publishedAt)
    years.set(y, [...(years.get(y) ?? []), p])
  }

  const slugs = new Set(posts.map((p) => p.slug))
  const mpesaCount = posts.filter((p) => PILLAR_SLUGS.includes(p.slug)).length
  // Lifecycle stages with the pieces that exist, for the collection band.
  const stages = PILLAR_STAGES.map((st) => ({
    ...st,
    count: st.slugs.filter((x) => slugs.has(x)).length,
  })).filter((st) => st.count)
  const first = chronological[chronological.length - 1]
  const span =
    first && lead && yearOf(first.publishedAt) !== yearOf(lead.publishedAt)
      ? `${yearOf(first.publishedAt)}–${yearOf(lead.publishedAt)}`
      : lead
        ? yearOf(lead.publishedAt)
        : ''

  return (
    <>
      {/* ---------- head ---------- */}
      <section className="wr-head" data-section="hero" aria-labelledby="archive-heading">
        <div className="wrap">
          <p className="eyebrow mono rise">
            <span className="tick" aria-hidden="true" />
            <b>Field notes</b>
            <span aria-hidden="true">·</span>
            <span>
              {total} pieces · {span}
            </span>
          </p>
          <div className="wr-top">
            <h1 id="archive-heading" className="wr-h1">
              <span>Writing</span>
            </h1>
            <ul className="wr-subjects" aria-label="Subjects">
              {subjects.map(([name, n]) => (
                <li key={name}>
                  <strong>{two(n)}</strong>
                  <span className="vh"> pieces,</span>
                  <span className="mono">{name}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="lede wr-lede">
            Notes from building and running the platforms on this site. {mpesaCount} of the {total}{' '}
            are about M-Pesa and the Daraja API; the rest are about performance, trust and
            verification, and things that broke in production.
          </p>
        </div>
      </section>

      {/* ---------- newest ---------- */}
      {lead ? (
        <section className="sec wr-lead-sec" data-section="work" aria-labelledby="latest-h">
          <div className="wrap">
            <h2 className="vh" id="latest-h">
              Latest
            </h2>
            <article className="proj wr-lead rv">
              <div className="art">
                <canvas className="artc" data-art={artFor(lead.category.title)} aria-hidden="true" />
                <p className="art__cap mono" aria-hidden="true">
                  <span>Latest</span>
                  <span>Illustration</span>
                </p>
              </div>
              <div className="proj__b">
                <p className="pmeta mono">
                  <span className="cat">{lead.category.title}</span>
                  <span>{lead.readingTime} min read</span>
                  <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time>
                </p>
                <h3>
                  <Link href={`/blog/${lead.slug}`}>{lead.title}</Link>
                </h3>
                <p className="proj__what">{lead.excerpt}</p>
                <p className="wr-lead__go mono" aria-hidden="true">
                  Read the piece <span>→</span>
                </p>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      {/* ---------- the M-Pesa collection ---------- */}
      {mpesaCount ? (
        <section className="sec" data-section="practice" aria-labelledby="pillar-h">
          <div className="wrap">
            <div className="wr-pillar rv">
              <div className="wr-pillar__art">
                <canvas className="artc" data-art="pulse" aria-hidden="true" />
              </div>
              <ol className="wr-stages" aria-label="The collection, by stage">
                {stages.map((st, i) => (
                  <li key={st.id}>
                    <span className="mono">S.{two(i + 1)}</span>
                    <Link href={`/mpesa#${st.id}`}>{st.title}</Link>
                    <span className="mono muted">
                      {st.count} {st.count === 1 ? 'piece' : 'pieces'}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="wr-pillar__foot">
                <div>
                  <p className="mono muted">
                    Collection · {mpesaCount} pieces on mobile money and fintech
                  </p>
                  <h2 id="pillar-h" className="wr-pillar__h">
                    M-Pesa in production
                  </h2>
                  <p className="muted">
                    Ordered by the integration lifecycle, from the first payment to reconciliation,
                    with a result-code reference.
                  </p>
                </div>
                <Link className="b b--p" href="/mpesa">
                  Open M-Pesa in production <span className="arr" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------- the archive ---------- */}
      <section className="sec" id="archive" data-section="reading" aria-labelledby="index-h">
        <div className="wrap">
          <div className="sh">
            <p className="sh__k mono">
              <b>Index</b> All pieces
            </p>
            <h2 id="index-h">Every piece, newest first</h2>
            <p className="sh__i">
              {total} on this site. Shorter studio notes are published at{' '}
              <a href={`${lockAndMercer.url}/notes`} rel="noopener" target="_blank">
                Lock&nbsp;&amp;&nbsp;Mercer
              </a>
              .
            </p>
          </div>

          {[...years.entries()].map(([year, items]) => (
            <div key={year} className="wr-year">
              <p className="wr-year__n" aria-hidden="true">
                {year}
              </p>
              <h3 className="vh">{year}</h3>
              <div className="own__rows wr-rows">
                {items.map((post) => (
                  <article key={post.slug} className="row rv">
                    <p className="pmeta mono">
                      <span className="cat">{post.category.title}</span>
                      <span>{post.readingTime} min read</span>
                      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                      {PILLAR_SLUGS.includes(post.slug) ? (
                        <span className="wr-tag">M-Pesa collection</span>
                      ) : null}
                    </p>
                    <div>
                      <h4>
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h4>
                      <p>{post.excerpt}</p>
                    </div>
                    <span className="go" aria-hidden="true">
                      →
                    </span>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- elsewhere ---------- */}
      <section className="sec" data-section="faq">
        <div className="wrap">
          <aside className="notes wr-notes rv" aria-labelledby="notes-h">
            <p className="chan mono">
              <b>Channel 02</b>
              <span>lockandmercer.com</span>
            </p>
            <h2 className="notes__h" id="notes-h">
              Studio notes · Lock&nbsp;&amp;&nbsp;Mercer
            </h2>
            <ol>
              {notes.map((note) => (
                <li key={note.href}>
                  <a href={note.href} rel="noopener" target="_blank">
                    <strong>{note.title}</strong>
                    <i aria-hidden="true">↗</i>
                    <span>{note.line}</span>
                    <span className="vh"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ol>
            <a className="all" href={`${lockAndMercer.url}/notes`} rel="noopener" target="_blank">
              All studio notes <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
      </section>
    </>
  )
}
