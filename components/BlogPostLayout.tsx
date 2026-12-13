import Link from 'next/link'
import type { ReactNode } from 'react'

import type { PostSummary } from '@/lib/sanity/types'
import ReadArticle from './ReadArticle'
import ReadingProgress from './ReadingProgress'
import ShareButtons from './ShareButtons'
import NewsletterCTA from './NewsletterCTA'
import TableOfContents from './article/TableOfContents'
import { PILLAR_SLUGS } from '@/lib/mpesa-pillar'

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
 * Article page: reading quality first. Wide margins, one measure, mono
 * metadata, no sidebar clutter beyond the section index.
 */
export default function BlogPostLayout({
  post,
  relatedPosts,
  headings,
  url,
  readableText,
  children,
}: BlogPostLayoutProps) {
  return (
    <article className="bg-paper text-ink">
      <ReadingProgress />

      <div className="co-wrap">
        <header className="rule-b pb-[clamp(36px,5vw,56px)] pt-[clamp(28px,4vw,48px)]">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-[clamp(32px,5vw,56px)]">
            <Link href="/blog" className="meta meta-ink">
              <span aria-hidden="true">←</span> All writing
            </Link>
            <p className="meta">
              {/*
                * Posts in the M-Pesa pillar link up to their parent.
                *
                * Nine posts covered this subject with no hub, so they competed
                * with each other for the same queries instead of accumulating
                * weight together. The link makes the parent-child relationship
                * real for a reader and legible to a crawler, and it goes in the
                * header rather than the footer because that is where someone
                * who landed from search decides whether this site has more.
                */}
              {PILLAR_SLUGS.includes(post.slug) ? (
                <>
                  <Link href="/mpesa" className="meta-ink">
                    M-Pesa in production
                  </Link>
                  <span aria-hidden="true"> · </span>
                </>
              ) : null}
              {post.category.title}
              <span aria-hidden="true"> · </span>
              {post.readingTime} min read
            </p>
          </div>

          <h1 className="display max-w-4xl text-[clamp(2.125rem,5vw,3.75rem)] tracking-[-0.035em]">
            {post.title}
          </h1>

          <p className="mt-6 max-w-[60ch] text-[clamp(1.0625rem,0.6vw+0.95rem,1.25rem)] leading-[1.55] text-ink-2">
            {post.excerpt}
          </p>

          <div className="meta mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="meta-ink">{post.author.name}</span>
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            {post.updatedAt && post.updatedAt !== post.publishedAt ? (
              <span>Revised {formatDate(post.updatedAt)}</span>
            ) : null}
          </div>
        </header>

        <div className="py-[clamp(40px,5vw,64px)] lg:grid lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            {readableText ? <ReadArticle title={post.title} text={readableText} /> : null}

            <div className="article-prose max-w-none">{children}</div>

            <div className="rule-t mt-14 pt-8">
              <ShareButtons title={post.title} url={url} description={post.excerpt} />
            </div>

            <NewsletterCTA />
          </div>

          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-24 space-y-10">
              <TableOfContents headings={headings} />
              <ShareButtons title={post.title} url={url} description={post.excerpt} compact />
            </div>
          </aside>
        </div>
      </div>

      {relatedPosts.length > 0 && (
        <div className="border-t border-rule bg-paper-2">
          <div className="co-wrap py-[clamp(56px,7vw,96px)]">
            <h2 className="display mb-8 text-[clamp(1.5rem,2.6vw,2rem)] tracking-[-0.03em]">
              Related
            </h2>
            <div className="grid gap-x-10 sm:grid-cols-2">
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug}
                  href={`/blog/${related.slug}`}
                  className="group border-t border-rule-dk pb-8 pt-6"
                >
                  <p className="meta">{related.category.title}</p>
                  <h3 className="mt-3 text-[clamp(1.1875rem,1.6vw,1.375rem)] leading-snug tracking-[-0.02em] decoration-1 underline-offset-4 group-hover:underline">
                    {related.title}
                  </h3>
                  <p className="prose-body mt-3 text-[0.9375rem]">{related.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
