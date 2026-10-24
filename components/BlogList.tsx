import Link from 'next/link'

import type { PostSummary } from '@/lib/sanity/types'

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * The writing archive as an index: date on the left, the piece in the
 * middle, its subject and length on the right. One ruled row per piece, the
 * whole row is the link, and nothing animates in — an archive should be
 * scannable the instant it loads.
 */
export default function BlogList({ posts }: { posts: PostSummary[] }) {
  const total = posts.length
  // The query puts featured pieces first, which suits the homepage. An
  // archive with a date on every row has to be chronological, or the dates
  // read as a sorting mistake.
  const chronological = [...posts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )

  return (
    <section aria-labelledby="archive-heading" className="co-wrap pb-[clamp(80px,10vw,136px)]">
      <div className="sec-head rule-t">
        <p className="meta">
          <span className="meta-accent">Field notes</span>
          <span aria-hidden="true"> · </span>
          {total} pieces
        </p>
        <h1
          id="archive-heading"
          className="display text-[clamp(2.5rem,6vw,4.5rem)] tracking-[-0.04em]"
        >
          Writing
        </h1>
        <p className="prose-body text-[1.0625rem]">
          Notes from building and running the platforms on this site. Most are about
          M-Pesa and the Daraja API; the rest cover web performance and architecture.
        </p>
      </div>

      <ol className="co-archive">
        {chronological.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="co-archive-row">
              <time className="meta" dateTime={post.publishedAt}>
                {formatDate(post.publishedAt)}
              </time>
              <span className="co-archive-main">
                <span className="co-archive-title">{post.title}</span>
                <span className="co-archive-excerpt">{post.excerpt}</span>
              </span>
              <span className="co-archive-meta meta">
                <span>{post.category.title}</span>
                <span>{post.readingTime} min read</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
