import Link from 'next/link'
import type { Metadata } from 'next'

/*
 * robots is null on purpose. Next.js injects <meta name="robots"
 * content="noindex"> on every not-found page itself. Declaring robots here
 * as well shipped two tags ("noindex" and "noindex, follow"); omitting it
 * inherited the layout's "index, follow" beside the injected noindex, which
 * is two tags that contradict each other. null clears the inheritance and
 * leaves the framework's single noindex, which is the correct state.
 */
export const metadata: Metadata = {
  title: 'Page not found',
  robots: null,
}

export default function NotFound() {
  return (
    <div className="co-wrap flex min-h-[70vh] flex-col justify-center py-[clamp(64px,10vw,128px)]">
      <p className="meta">
        <span className="meta-accent">404</span>
        <span aria-hidden="true">{'  —  '}</span>
        Not in the record
      </p>
      <h1 className="display mt-5 max-w-3xl text-[clamp(2.75rem,7vw,5.5rem)] tracking-[-0.045em]">
        That page doesn’t exist.
      </h1>
      <p className="prose-body mt-6">
        The link may be out of date, or the page may have moved.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="co-btn primary">
          Go to the homepage
        </Link>
        <Link href="/blog" className="co-btn">
          Read the writing <span className="arw" aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  )
}
