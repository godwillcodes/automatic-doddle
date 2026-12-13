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

const ROUTES = [
  { href: '/', k: '01', label: 'Homepage', note: 'What I build and run' },
  { href: '/blog', k: '02', label: 'Writing', note: 'Field notes, newest first' },
  { href: '/mpesa', k: '03', label: 'M-Pesa in production', note: 'The Daraja collection' },
  { href: '/contact', k: '04', label: 'Contact', note: 'Tell me which link broke' },
]

export default function NotFound() {
  return (
    <section className="nf" data-section="hero" aria-labelledby="nf-h">
      <div className="wrap">
        <p className="eyebrow mono rise">
          <span className="tick" aria-hidden="true" />
          <b>404</b>
          <span aria-hidden="true">·</span>
          <span>Signal lost</span>
        </p>
        <div className="nf__grid">
          <div className="nf__copy">
            <h1 className="nf-h1" id="nf-h">
              <span>Not in</span> <span>the record.</span>
            </h1>
            <p className="nf__lede rise d1">
              The link may be out of date, or the page may have moved. One of these will get you
              back on the line.
            </p>
          </div>
          <p className="nf__code mono" aria-hidden="true">
            404
          </p>
        </div>
        <div className="knot" id="knot-cta" aria-hidden="true" />
        <nav aria-label="Where to go instead">
          <ul className="nf__routes">
            {ROUTES.map((r) => (
              <li key={r.href}>
                <Link href={r.href}>
                  <span className="mono" aria-hidden="true">
                    {r.k}
                  </span>
                  <strong>{r.label}</strong>
                  <span className="nf__note">{r.note}</span>
                  <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
