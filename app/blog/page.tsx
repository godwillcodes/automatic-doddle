import type { Metadata } from 'next'

import BlogList from '@/components/BlogList'
import StructuredData from '@/components/StructuredData'
import { blogGraph } from '@/lib/seo/graph'
import { getAllPosts } from '@/lib/sanity/queries'
import { absoluteUrl, site } from '@/lib/site'

/**
 * Falls back to hourly regeneration so a Studio publish reaches the site even
 * if the Sanity webhook at /api/revalidate is not configured. The webhook
 * makes it immediate.
 */
export const revalidate = 3600


// 37 characters, so the templated title lands at 54 — inside the ~60 Google
// shows. The previous 50-character version truncated in every SERP.
const title = 'Writing on web engineering and M-Pesa'
const description =
  'Field notes on building for the web: M-Pesa and Daraja integration, Core Web Vitals, and the architecture decisions that hold up in production.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absoluteUrl('/blog') },
  openGraph: {
    type: 'website',
    url: absoluteUrl('/blog'),
    title,
    description,
    siteName: site.name,
    // Declared explicitly. Setting `openGraph` on a page replaces the parent
    // object rather than merging into it, so omitting images here drops every
    // og:image the root layout defines.
    images: [{ url: absoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [absoluteUrl('/opengraph-image')],
  },
}

export default async function BlogPage() {
  const fetched = await getAllPosts()
  // An empty read is almost always an auth or network failure (the dataset is
  // private, and a tokenless read returns zero rows with no error). Throwing
  // fails the build, and on revalidation keeps the last good page cached
  // instead of publishing an empty archive for an hour.
  if (!fetched.length) throw new Error('blog: 0 posts returned from Sanity')

  // One order for the page and its structured data: newest first.
  const posts = [...fetched].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  )

  return (
    <>
      <StructuredData graph={blogGraph(title, description, posts)} />
      <BlogList posts={posts} />
    </>
  )
}
