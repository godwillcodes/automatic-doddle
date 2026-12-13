import Link from 'next/link'
import type { ReactNode } from 'react'

import type { PostSummary } from '@/lib/sanity/types'
import { artFor } from '@/lib/art'
import { PILLAR_SLUGS } from '@/lib/mpesa-pillar'
import ReadArticle from './ReadArticle'
import ReadingProgress from './ReadingProgress'
import ShareButtons from './ShareButtons'
import NewsletterCTA from './NewsletterCTA'
import TableOfContents from './article/TableOfContents'

interface Heading {
  id: string
  text: string
  level: number
}

interface BlogPostLayoutProps {
  post: PostSummary & { targetKeyword?: string }
  relatedPosts: PostSummary[]
  headings: Heading[]
  /** Resolved on the server so share links can't disagree across hydration. */
  url: string
  readableText?: string
  children: ReactNode
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    // Same zone as the archive, so a late-evening UTC time never shows a
    // different day on the article than in the list.
    timeZone: 'Africa/Nairobi',
  })
}

/**
 * Article page in the Live Signal design. The head carries the facts a
 * reader checks first (who, when, how long, which collection); the body is
 * one measure with the section index on a rail; the field drops to its
 * quietest mode under the prose.
 */
export default function BlogPostLayout({
  post,
  relatedPosts,
  headings,
  url,
  readableText,
  children,
}: BlogPostLayoutProps) {
  const inPillar = PILLAR_SLUGS.includes(post.slug)
  const revised = post.updatedAt && post.updatedAt !== post.publishedAt
  // Same-day revisions read as noise in the facts strip.
  const showRevised = revised && formatDate(post.updatedAt!) !== formatDate(post.publishedAt)

  return (
    <>
      <ReadingProgress />

      <article aria-labelledby="ar-h">
        {/* ---------- head ---------- */}
        <header className="ar-head" data-section="writing">
          <div className="wrap">
            <nav aria-label="Breadcrumb" className="eyebrow mono rise ar-crumb">
              <span className="tick" aria-hidden="true" />
              <ol>
              {/*
               * Posts in the M-Pesa pillar link up to their parent: nine posts
               * on one subject accumulate weight through the hub instead of
               * competing with each other, and the head is where someone who
               * landed from search decides whether this site has more.
               */}
              <li>
                {inPillar ? (
                  <Link href="/mpesa">M-Pesa in production</Link>
                ) : (
                  <Link href="/blog">Writing</Link>
                )}
              </li>
              <li aria-current="page">Article</li>
              </ol>
            </nav>

            <div className="ar-top">
              <div className="ar-top__copy">
                <h1 className="ar-h1" id="ar-h">
                  {/* "M-Pesa" never breaks at its hyphen. */}
                  <span>
                    {post.title.split(/(M-Pesa)/).map((part, i) =>
                      part === 'M-Pesa' ? (
                        <span key={i} className="nowrap">
                          M-Pesa
                        </span>
                      ) : (
                        part
                      )
                    )}
                  </span>
                </h1>
                <p className="ar-lede rise">{post.excerpt}</p>
              </div>
              <figure className="ar-art rise d2" aria-hidden="true">
                <canvas className="artc" data-art={artFor(post.category.title)} />
                <span className="fig-k mono">Fig. 01</span>
                <figcaption className="mono">
                  <span>Illustration</span>
                  <span>{post.category.title}</span>
                </figcaption>
              </figure>
            </div>

            <dl className="ar-facts">
              <div>
                <dt className="mono">By</dt>
                <dd>
                  <Link href="/about" rel="author">
                    {post.author.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="mono">Published</dt>
                <dd>
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </dd>
              </div>
              {showRevised ? (
                <div>
                  <dt className="mono">Revised</dt>
                  <dd>
                    <time dateTime={post.updatedAt}>{formatDate(post.updatedAt!)}</time>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="mono">Reading time</dt>
                <dd>{post.readingTime} min</dd>
              </div>
              <div>
                <dt className="mono">Subject</dt>
                <dd>{post.category.title}</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* ---------- body ---------- */}
        <div className="ar-body" data-section="reading">
          <div className="wrap ar-grid">
            <aside className="ar-rail" aria-label="Article tools">
              <div className="ar-rail__in">
                <TableOfContents headings={headings} />
                {/* Reserved, so the prose does not jump when the client-only
                    listen control appears above it on narrow screens. */}
                {readableText ? (
                  <div className="ar-listen-slot">
                    <ReadArticle title={post.title} text={readableText} />
                  </div>
                ) : null}
              </div>
            </aside>

            <div className="ar-main">
              <TableOfContents headings={headings} variant="compact" />
              <div className="article-prose">{children}</div>

              <div className="ar-end">
                <p className="ar-end__k mono" aria-hidden="true">
                  <i className="live-dot" /> End of article
                </p>
                <ShareButtons title={post.title} url={url} description={post.excerpt} />
              </div>

              <NewsletterCTA />
            </div>
          </div>
        </div>
      </article>

      {/* ---------- next ---------- */}
      {relatedPosts.length > 0 ? (
        <section className="sec ar-next" data-section="writing" aria-labelledby="next-h">
          <div className="wrap">
            <p className="cta__k mono">
              <b>Next</b> From the archive
            </p>
            <h2 id="next-h">Related</h2>
            <div className="own__rows ar-rows">
              {relatedPosts.map((related) => (
                <article key={related.slug} className="row">
                  <p className="pmeta mono">
                    <span className="cat">{related.category.title}</span>
                    <span>{related.readingTime} min read</span>
                  </p>
                  <div>
                    <h3>
                      <Link href={`/blog/${related.slug}`}>{related.title}</Link>
                    </h3>
                    <p>{related.excerpt}</p>
                  </div>
                  <span className="go" aria-hidden="true">
                    →
                  </span>
                </article>
              ))}
            </div>
            <p className="ar-next__all">
              <Link className="b b--g" href="/blog">
                All writing{' '}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </Link>
            </p>
          </div>
        </section>
      ) : null}
    </>
  )
}
