import Link from 'next/link'

import FooterClock from '@/components/FooterClock'
import { lockAndMercer, site } from '@/lib/site'

/**
 * "End of transmission": the address, then an index of every profile.
 *
 * Every profile link carries rel="me". That attribute ties this site to the
 * profiles and the profiles back to the schema's sameAs, which is how a
 * search engine merges them into one person.
 *
 * One footer landmark. The column labels are h2, not h4: they render on every
 * page, and a deeper level made the outline skip whenever a page's last
 * heading was an h2.
 */
export default function Footer() {
  return (
    <footer className="ft no-print">
      <div className="wrap">
        <div className="eot">
          <div className="eot__mark">
            <p className="mono">End of transmission</p>
            <p className="eot__line">
              {site.author.name} <span>· Nairobi, Kenya</span>
            </p>
            <a className="eot__mail" href={`mailto:${site.author.email}`}>
              {site.author.email}
            </a>
          </div>
          <nav className="fg" aria-label="Footer">
            <div>
              <h2 id="fg-w">Writing</h2>
              <Link href="/about">About</Link>
              <Link href="/blog">Field notes</Link>
              <Link href="/mpesa">M-Pesa in production</Link>
              <a href={`${lockAndMercer.url}/notes`} rel="noopener" target="_blank">
                Lock &amp; Mercer notes <small aria-hidden="true">↗</small>
              </a>
              <a href="https://iamgodwillb.medium.com/" rel="me noopener" target="_blank">
                Medium archive <small aria-hidden="true">↗</small>
              </a>
            </div>
            <div>
              <h2 id="fg-p">In person</h2>
              <a href="https://www.instagram.com/realgodwillbarasa/" rel="me noopener" target="_blank">
                Instagram <small>@realgodwillbarasa</small>
              </a>
              <a href="https://www.youtube.com/@realgodwillbarasa" rel="me noopener" target="_blank">
                YouTube <small>@realgodwillbarasa</small>
              </a>
              <a href="https://www.linkedin.com/in/godwillcodes/" rel="me noopener" target="_blank">
                LinkedIn <small>@godwillcodes</small>
              </a>
            </div>
            <div>
              <h2 id="fg-c">Code</h2>
              <a href="https://github.com/godwillcodes" rel="me noopener" target="_blank">
                GitHub <small>@godwillcodes</small>
              </a>
              <a href="https://dev.to/realgodwillbarasa" rel="me noopener" target="_blank">
                DEV <small>@realgodwillbarasa</small>
              </a>
            </div>
            <div>
              <h2 id="fg-v">Ventures</h2>
              <a href={lockAndMercer.teamProfile} rel="me noopener" target="_blank">
                Lock &amp; Mercer <small aria-hidden="true">↗</small>
              </a>
              <a href="https://www.spaceyako.com" rel="noopener" target="_blank">
                SpaceYako <small aria-hidden="true">↗</small>
              </a>
            </div>
          </nav>
        </div>
        <div className="flat" id="knot-end" aria-hidden="true" />
        <div className="ft__bar mono">
          <span>
            © {new Date().getFullYear()} {site.author.name} · Nairobi, Kenya
          </span>
          <span>Built with Next.js and Sanity, hosted on Vercel.</span>
          <FooterClock />
          <a href="#main-content">Back to top ↑</a>
        </div>
      </div>
    </footer>
  )
}
