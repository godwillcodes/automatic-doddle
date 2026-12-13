import ContactForm from '@/components/ContactForm'
import CopyEmail from '@/components/CopyEmail'
import StructuredData from '@/components/StructuredData'
import { profiles } from '@/lib/person'
import { contactGraph } from '@/lib/seo/graph'
import { Metadata } from 'next'

import { absoluteUrl, lockAndMercer, site } from '@/lib/site'

const DESCRIPTION =
  'Contact Godwill Barasa, senior software engineer in Nairobi and founder of Lock & Mercer. Email goes to his own inbox, separate from the studio.'

export const metadata: Metadata = {
  title: 'Contact',
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/contact') },
  openGraph: {
    url: absoluteUrl('/contact'),
    siteName: site.name,
    title: 'Contact · Godwill Barasa',
    description: 'Email goes to his own inbox, separate from the studio.',
    type: 'website',
    // Explicit: a page-level `openGraph` replaces the parent object rather
    // than merging, so omitting images drops the layout's og:image entirely.
    images: [
      { url: absoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: 'Godwill Barasa' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [absoluteUrl('/opengraph-image')],
    title: 'Contact · Godwill Barasa',
    description: 'Email goes to his own inbox, separate from the studio.',
  },
}

/**
 * The contact page: the address first and large, the facts about the line
 * beside it, the form as the quieter second path, profiles last.
 */
export default function ContactPage() {
  const email = site.author.email

  return (
    <>
      <StructuredData graph={contactGraph(`Contact ${site.name}`, DESCRIPTION)} />

      {/* ---------- the line ---------- */}
      <section className="ct-hero" data-section="contact" aria-labelledby="contact-h">
        <div className="wrap">
          <p className="eyebrow mono rise">
            <span className="tick" aria-hidden="true" />
            <b>01</b>
            <span>Contact {site.name}</span>
            <span aria-hidden="true">·</span>
            <span>Direct line</span>
          </p>
          <h1 className="ct-h1" id="contact-h">
            <span>Email me</span> <span>directly.</span>
          </h1>
          {/* The field converges here, in the empty band under the heading,
              as it does under the homepage's closing line. */}
          <div className="knot ct-knot" id="knot-cta" aria-hidden="true" />

          <div className="ct-grid">
            <div className="ct-main">
              <p className="ct-lede rise d1">
                This inbox is mine, separate from the studio&rsquo;s. Tell me what you are
                building and when you need it. I read everything, and I take on very little.
              </p>
              <div className="ct-mail rise d2">
                <a className="ct-big" href={`mailto:${email}`}>
                  {email.split('@')[0]}@<wbr />
                  {email.split('@')[1]}
                </a>
                <CopyEmail email={email} />
              </div>
            </div>

            <div className="ct-sheet rise d3">
              <h2 className="chan mono">
                <b>The line</b>
                <span aria-hidden="true">
                  <i className="live-dot" /> Open
                </span>
              </h2>
              <dl className="ct-id">
                <div>
                  <dt className="mono">Inbox</dt>
                  <dd>Mine, not the studio&rsquo;s</dd>
                </div>
                <div>
                  <dt className="mono">Outside work</dt>
                  <dd>Very little</dd>
                </div>
                <div>
                  <dt className="mono">Studio work</dt>
                  <dd>
                    <a href={lockAndMercer.url} rel="noopener" target="_blank">
                      Lock &amp; Mercer
                      <span className="vh"> (opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="mono">Time zone</dt>
                  <dd>Nairobi, EAT (UTC+3)</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- the form ---------- */}
      <section className="sec ct-write" data-section="practice" aria-labelledby="write-h">
        <div className="wrap ct-split">
          <div className="ct-split__head">
            <p className="cta__k mono">
              <b>02</b> Form
            </p>
            <h2 id="write-h">Or write here.</h2>
            <p className="muted">
              For when email is awkward. Expect a reply at the address you give.
            </p>
            <p className="muted ct-nojs">
              This form needs JavaScript. Email{' '}
              <a href={`mailto:${email}`}>{email}</a> instead.
            </p>
          </div>
          <ContactForm email={email} />
        </div>
      </section>

      {/* ---------- profiles ---------- */}
      <section className="sec ct-else" data-section="elsewhere" aria-labelledby="else-h">
        <div className="wrap ct-split">
          <div className="ct-split__head">
            <p className="cta__k mono">
              <b>03</b> Elsewhere
            </p>
            <h2 id="else-h">Profiles.</h2>
            <p className="muted">The same person on each of these.</p>
          </div>
          <ul className="ab-profiles">
            {profiles.map((p, i) => (
              <li key={p.href}>
                <a href={p.href} rel="me noopener" target="_blank">
                  <span className="mono" aria-hidden="true">
                    P.{String(i + 1).padStart(2, '0')}
                  </span>
                  <strong>{p.label}</strong>
                  <span className="ab-profiles__url mono">
                    {p.href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '')}
                  </span>
                  <i aria-hidden="true">↗</i>
                  <span className="vh"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
