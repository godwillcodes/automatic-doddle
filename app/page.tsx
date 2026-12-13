import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import StructuredData from '@/components/StructuredData'
import { education, faqs, notes, photographs, primaryPhotograph, record } from '@/lib/person'
import { getAllPosts } from '@/lib/sanity/queries'
import { homeGraph } from '@/lib/seo/graph'
import { absoluteUrl, lockAndMercer, site } from '@/lib/site'

/**
 * The homepage, in the "Live Signal" design.
 *
 * Order: who he is, what he runs, what he works on, what he has written,
 * where he has worked, what he built for others, what he looks like, the
 * questions people search, and how to reach him.
 *
 * The canvases (data-art) are illustration only and say so on the page; no
 * line encodes a number. Every figure in the copy is checkable: four live
 * platforms, the article count from Sanity, and the dated record.
 */
export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: absoluteUrl('/') },
}

interface Platform {
  slug: string
  name: string
  layout: 'p1' | 'p2' | 'p3' | 'p4'
  art: 'ring' | 'reroute' | 'broadcast' | 'sparse'
  artNote: string
  /** Large outlined name over the illustration; only on the wide cards. */
  artName?: boolean
  role: string
  what: string
  detail: string
  stack: string[]
  url: string
  urlLabel: string
  caseStudy: { href: string; label: string }
}

const PLATFORMS: Platform[] = [
  {
    slug: 'spaceyako',
    name: 'SpaceYako',
    layout: 'p1',
    art: 'ring',
    artNote: 'a badge that expires',
    artName: true,
    role: 'Built and run through Lock & Mercer',
    what: 'A property marketplace for Kenya. Agents pay to list, people looking for a house pay nothing, and no money passes between users.',
    detail:
      "An agent's verified badge is tied to the expiry date on their practising certificate. The day the certificate lapses, the badge comes off without anyone touching it.",
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'M-Pesa Daraja'],
    url: 'https://www.spaceyako.com',
    urlLabel: 'spaceyako.com',
    caseStudy: { href: `${lockAndMercer.url}/ventures/spaceyako`, label: 'Venture page' },
  },
  {
    slug: 'business-report',
    name: 'Business Report',
    layout: 'p2',
    art: 'reroute',
    artNote: 'every route arrives',
    role: 'Rebuilt and run',
    what: 'An independent Kenyan business publication. I rebuilt it as a server-rendered newsroom.',
    detail:
      "I didn't sign off the migration until every old URL either resolved or redirected on the live site. A decade of archive kept its search history.",
    stack: ['Next.js', 'Sanity', 'ISR', 'Redirect mapping'],
    url: 'https://www.businessreport.co.ke',
    urlLabel: 'businessreport.co.ke',
    caseStudy: { href: `${lockAndMercer.url}/work/business-report`, label: 'Case study' },
  },
  {
    slug: 'khendo-fm',
    name: 'Khendo FM',
    layout: 'p3',
    art: 'broadcast',
    artNote: 'broadcast',
    role: 'Migrated and run',
    what: 'A radio station heard across Western Kenya and the North Rift.',
    detail:
      "The site reads now-playing and on-air state from the broadcast stream itself, so it can't say something the transmitter isn't doing.",
    stack: ['Next.js', 'Sanity', 'Stream metadata', 'Edge cache'],
    url: 'https://www.khendofm.co.ke',
    urlLabel: 'khendofm.co.ke',
    caseStudy: { href: `${lockAndMercer.url}/work/khendo-fm`, label: 'Case study' },
  },
  {
    slug: 'cofek',
    name: 'COFEK',
    layout: 'p4',
    art: 'sparse',
    artNote: 'a weak connection',
    artName: true,
    role: 'Rebuilt and run',
    what: 'The Consumers Federation of Kenya. I rebuilt the site for readers on whatever connection they have.',
    detail:
      "The performance budget is set and measured on 3G, because that is closer to how COFEK's readers browse than office wifi.",
    stack: ['Next.js', 'Sanity', 'Performance budgets', 'WCAG 2.1'],
    url: 'https://cofek.africa',
    urlLabel: 'cofek.africa',
    caseStudy: { href: `${lockAndMercer.url}/work/cofek`, label: 'Case study' },
  },
]

const PRACTICE = [
  {
    title: 'Mobile money',
    body: 'M-Pesa Daraja in production. STK Push, callbacks, B2C payouts, refunds and reversals, idempotency, reconciliation.',
  },
  {
    title: 'Publishing platforms',
    body: 'Server-rendered newsrooms on Next.js and Sanity, and caching that holds through a traffic spike.',
  },
  {
    title: 'Migrations',
    body: "Moving a live site without losing its search history. The redirect map decides when it's done.",
  },
  {
    title: 'Broadcast',
    body: 'Station sites that read on-air and now-playing state from the stream.',
  },
  {
    title: 'Slow connections',
    body: 'Performance budgets measured on 3G, and accessibility to WCAG.',
  },
  {
    title: 'After launch',
    body: 'Monitoring, scheduled jobs and incidents on the platforms I run.',
  },
]

interface ElsewhereItem {
  name: string
  tag: string
  line: string
  links: { href: string; label: string }[]
}

/**
 * Work that is not run from here: client sites from the agency years, one
 * product, and open source. Every URL was checked live before it was listed;
 * joinstartup.africa was dropped when the lapsed domain turned out to
 * redirect to a gambling site.
 */
const ELSEWHERE: ElsewhereItem[] = [
  {
    name: 'Safaricom',
    tag: 'Client',
    line: "Kenya's largest telco and the home of M-Pesa. I worked on its public website during my agency years.",
    links: [{ href: 'https://www.safaricom.co.ke/', label: 'safaricom.co.ke' }],
  },
  {
    name: 'Safaricom Newsroom',
    tag: 'Client',
    line: "The telco's press and stories platform, publishing daily.",
    links: [{ href: 'https://newsroom.safaricom.co.ke/', label: 'newsroom.safaricom.co.ke' }],
  },
  {
    name: 'Co-operative Bank of Kenya',
    tag: 'Client',
    line: "The public website of one of Kenya's largest banks, from the same agency years.",
    links: [{ href: 'https://www.co-opbank.co.ke/', label: 'co-opbank.co.ke' }],
  },
  {
    name: 'Co-op Diaspora Banking',
    tag: 'Client',
    line: "The bank's arm for Kenyans banking from abroad.",
    links: [{ href: 'https://diaspora.co-opbank.co.ke/', label: 'diaspora.co-opbank.co.ke' }],
  },
  {
    name: 'Find Din Terapeut',
    tag: 'Client',
    line: 'A directory for finding a therapist, serving the whole of Denmark.',
    links: [{ href: 'https://finddinterapeut.dk/', label: 'finddinterapeut.dk' }],
  },
  {
    name: 'PixelPress',
    tag: 'Open source · TypeScript',
    line: 'Image compression that binary-searches the quality setting for the smallest file that still looks right. Built with Next.js and Sharp.',
    links: [
      { href: 'https://exact80.vercel.app', label: 'Live app' },
      { href: 'https://github.com/godwillcodes/PixelPress', label: 'Source' },
    ],
  },
  {
    name: 'WP Site Performance Tracker',
    tag: 'Open source · PHP',
    line: 'Runs scheduled Lighthouse audits on a WordPress site, collects Core Web Vitals from real visitors, and reports the two side by side.',
    links: [{ href: 'https://github.com/godwillcodes/WPSitePerformanceTracker', label: 'Source' }],
  },
  {
    name: 'Axis AI',
    tag: 'Product',
    line: 'An AI workspace covering engagement, social content, learning and productivity.',
    links: [{ href: 'https://myaxis.ai/', label: 'myaxis.ai' }],
  },
  {
    name: 'Belva Digital',
    tag: 'Agency',
    line: 'The marketing-technology agency I worked at from 2021 to 2024, including on its own site.',
    links: [{ href: 'https://belvadigital.com/', label: 'belvadigital.com' }],
  },
  {
    name: 'GrowthLab',
    tag: 'Agency',
    line: 'The website of a digital transformation agency.',
    links: [{ href: 'https://growthlab.digital/', label: 'growthlab.digital' }],
  },
]

/**
 * Grid order and slot for each photograph, with the width it renders at, so
 * the browser never fetches more than the 640px sources hold. The studio
 * portrait is already the hero, so the grid opens with a different frame.
 */
const PHOTO_ORDER = [
  {
    src: '/photographs/godwill-barasa-white-jacket.jpg',
    cls: 'f1',
    sizes: '(min-width: 901px) 26vw, 100vw',
  },
  {
    src: '/photographs/godwill-barasa-studio-portrait.jpg',
    cls: 'f2',
    sizes: '(min-width: 901px) 20vw, 50vw',
  },
  {
    src: '/photographs/godwill-barasa-denim-jacket.jpg',
    cls: 'f3',
    sizes: '(min-width: 901px) 26vw, 50vw',
  },
  {
    src: '/photographs/godwill-barasa-crouching-by-car.jpg',
    cls: 'f4',
    sizes: '(min-width: 901px) 15vw, 50vw',
  },
  {
    src: '/photographs/godwill-barasa-leather-jacket.jpg',
    cls: 'f5',
    sizes: '(min-width: 901px) 15vw, 50vw',
  },
]

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Nairobi',
  })
}

const two = (n: number) => String(n).padStart(2, '0')

export default async function Home() {
  const posts = await getAllPosts()
  const total = posts.length
  // The query orders featured pieces first, then newest.
  const featured = posts.slice(0, 6)
  const [lead, ...rest] = featured
  const cards = rest.slice(0, 2)
  const rows = rest.slice(2, 5)

  // FAQs split into two columns; the first of each starts open.
  const half = Math.ceil(faqs.length / 2)
  const faqCols = [faqs.slice(0, half), faqs.slice(half)]

  return (
    <>
      <StructuredData graph={homeGraph(faqs)} />

      {/* ---------- hero ---------- */}
      <section className="hero" data-section="hero" aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="eyebrow mono rise">
                <span className="tick" aria-hidden="true" />
                {/* The standing title. The per-employer role ("Senior
                    Engineer, Web Platform") is in the copy and the record. */}
                <b>Senior Software Engineer</b>
                <span aria-hidden="true">·</span>
                <span>Nairobi, Kenya</span>
              </p>
              {/* The space between the spans is load-bearing: they are
                  blocks, so without it the H1's text reads "GodwillBarasa",
                  the exact string a crawler takes as the person's name. */}
              <h1 className="h1" id="hero-h">
                <span>Godwill</span> <span>Barasa</span>
              </h1>
              {/* No entrance animation: this line is the likely LCP element,
                  and holding it at opacity 0 delays the metric. */}
              <p className="hero-display">
                I build web platforms in Kenya and keep them <em>running.</em>
              </p>
            </div>
            <div className="hero__art rise d1">
              <figure className="portrait">
                <Image
                  src={primaryPhotograph.src}
                  alt={primaryPhotograph.alt}
                  fill
                  sizes="(min-width: 901px) 32vw, (min-width: 641px) 50vw, 100vw"
                  preload
                  fetchPriority="high"
                />
                <canvas className="artc" data-art="scan" aria-hidden="true" />
                <span className="fig-k mono" aria-hidden="true">
                  Fig. 01
                </span>
                {/* The caption names the setting only: where each frame was
                    taken is not on record. */}
                <figcaption className="mono">
                  <span>{primaryPhotograph.caption}</span>
                  <span>Portrait</span>
                </figcaption>
                <span className="corner tl" aria-hidden="true" />
                <span className="corner br" aria-hidden="true" />
              </figure>
              <p className="illus-note mono">Illustration · carrier lines, not data</p>
            </div>
          </div>

          <div className="hero__lower">
            <div className="hero__text rise d3">
              <p className="lede">
                Four of them are live right now. When something breaks on any of them, it comes
                to me.
              </p>
              <p>
                I&rsquo;m Senior Engineer, Web Platform at <a href="#record">Piedmont Global</a>,
                and I founded{' '}
                <a href={lockAndMercer.teamProfile} rel="noopener" target="_blank">
                  Lock&nbsp;&amp;&nbsp;Mercer
                </a>
                , the Nairobi studio that owns SpaceYako. Most of my work is TypeScript and Node
                on Postgres or MySQL. The hard parts are usually{' '}
                <span className="whitespace-nowrap">M-Pesa</span>, radio broadcast feeds, and pages
                that have to load on a weak connection.
              </p>
              <p>
                <Link href="/about">Full biography and dated record</Link>
              </p>
            </div>
            <div className="hero__cta rise d4">
              <div className="ctas">
                <a className="b b--p" href="#work">
                  See what&rsquo;s running{' '}
                  <span className="arr" aria-hidden="true">
                    →
                  </span>
                </a>
                <a className="b b--g" href={`mailto:${site.author.email}`}>
                  Email me
                </a>
              </div>
              <p className="avail">I take on very little outside work. If it sounds like a fit, email me.</p>
            </div>
          </div>

          <ul className="facts rise d4">
            <li>
              <span className="mono">Location</span>
              <strong>Nairobi, EAT · UTC+3</strong>
            </li>
            <li>
              <span className="mono">Platforms</span>
              <strong>
                <em>{PLATFORMS.length}</em> platforms in production
              </strong>
            </li>
            <li>
              <span className="mono">Writing</span>
              <strong>
                <em>{total}</em> pieces published here
              </strong>
            </li>
            <li>
              <span className="mono">Record</span>
              <strong>Shipping since 2018</strong>
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- work ---------- */}
      <section className="sec work" id="work" data-section="work" aria-labelledby="work-h">
        {/* Older links and sitelinks point at #operating. */}
        <span id="operating" aria-hidden="true" />
        <div className="wrap">
          <div className="sh work-head">
            <div className="work-head__t">
              <p className="work-head__k mono">01 · Work</p>
              <h2 id="work-h">In production</h2>
            </div>
            <p className="sh__i">
              Four platforms, all live. Each one links to the site and to its case study.
            </p>
          </div>
          <div className="knot" id="knot-work" aria-hidden="true">
            <span className="mono">Illustration</span>
            <span className="mono">{two(PLATFORMS.length)} platforms</span>
          </div>
          <div className="projects">
            {PLATFORMS.map((p, i) => (
              <article key={p.slug} className={`proj ${p.layout} rv`} aria-labelledby={`${p.slug}-h`}>
                <div className="art">
                  <canvas className="artc" data-art={p.art} aria-hidden="true" />
                  <p className="art__cap mono" aria-hidden="true">
                    <span>Illustration · {p.artNote}</span>
                    <span>{p.urlLabel}</span>
                  </p>
                  {p.artName ? (
                    <span className="art__name" aria-hidden="true">
                      {p.name}
                    </span>
                  ) : null}
                </div>
                <div className="proj__b">
                  <p className="pm mono">
                    <span className="n">
                      {two(i + 1)} / {two(PLATFORMS.length)}
                    </span>
                    <span className="live">Live</span>
                    <span>{p.role}</span>
                  </p>
                  <h3 id={`${p.slug}-h`}>{p.name}</h3>
                  <p className="proj__what">{p.what}</p>
                  <div className="detail">
                    <p className="mono">The detail</p>
                    <p>{p.detail}</p>
                  </div>
                  <ul className="stack" aria-label={`${p.name} stack`}>
                    {p.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <p className="links">
                    <a href={p.url} rel="noopener" target="_blank">
                      {p.urlLabel} <span aria-hidden="true">↗</span>
                    </a>
                    <a href={p.caseStudy.href} rel="noopener" target="_blank">
                      {p.caseStudy.label} <span aria-hidden="true">↗</span>
                    </a>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- practice ---------- */}
      <section className="sec" id="practice" data-section="practice" aria-labelledby="practice-h">
        <div className="wrap">
          <div className="practice__grid">
            <div className="pr-left">
              <p className="sh__k mono">
                <b>02</b> Practice
              </p>
              <h2 id="practice-h">What I work on</h2>
              <div className="pulse rv">
                <canvas className="artc" data-art="pulse" aria-hidden="true" />
                <div className="pulse__foot">
                  <p className="mono muted">Illustration · request and callback</p>
                  <Link href="/mpesa">
                    M-Pesa in production <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
            <ul className="areas">
              {PRACTICE.map((a, i) => (
                <li key={a.title} className="rv">
                  <span className="mono">P.{two(i + 1)}</span>
                  <h3>{a.title}</h3>
                  <p>{a.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- writing ---------- */}
      <section className="sec" id="writing" data-section="writing" aria-labelledby="writing-h">
        <div className="wrap">
          <div className="sh">
            <p className="sh__k mono">
              <b>03</b> Writing
            </p>
            <h2 id="writing-h">Writing</h2>
            <p className="sh__i">
              {featured.length < total ? `${featured.length} of the ${total}` : `All ${total}`}{' '}
              pieces on this site. The shorter studio notes are published at Lock&nbsp;&amp;&nbsp;Mercer.
            </p>
          </div>
          <div className="writing__grid">
            <div className="own">
              <p className="chan mono">
                <b>Channel 01 · On this site</b>
                <span>
                  {featured.length} of {total}
                </span>
              </p>
              {lead ? (
                <div className="own__cards">
                  <article className="post post--lead rv">
                    <div className="lead-mark" aria-hidden="true">
                      <canvas className="artc" data-art="ring" data-small="1" />
                    </div>
                    <p className="pmeta mono">
                      <span className="cat">{lead.category.title}</span>
                      <span>{lead.readingTime} min read</span>
                      <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time>
                    </p>
                    <h3>
                      <Link href={`/blog/${lead.slug}`}>{lead.title}</Link>
                    </h3>
                    <p>{lead.excerpt}</p>
                  </article>
                  {cards.map((post) => (
                    <article key={post.slug} className="post rv">
                      <p className="pmeta mono">
                        <span className="cat">{post.category.title}</span>
                        <span>{post.readingTime} min read</span>
                        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                      </p>
                      <h3>
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p>{post.excerpt}</p>
                    </article>
                  ))}
                </div>
              ) : null}
              {rows.length ? (
                <div className="own__rows">
                  {rows.map((post) => (
                    <article key={post.slug} className="row rv">
                      <p className="pmeta mono">
                        <span className="cat">{post.category.title}</span>
                        <span>{post.readingTime} min read</span>
                        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                      </p>
                      <div>
                        <h3>
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h3>
                        <p>{post.excerpt}</p>
                      </div>
                      <span className="go" aria-hidden="true">
                        →
                      </span>
                    </article>
                  ))}
                </div>
              ) : null}
              <Link className="all" href="/blog">
                Read all {total} pieces <span aria-hidden="true">→</span>
              </Link>
            </div>

            <aside className="notes rv" aria-labelledby="notes-h">
              <p className="chan mono">
                <b>Channel 02</b>
                <span>lockandmercer.com</span>
              </p>
              <h3 className="notes__h" id="notes-h">
                Studio notes · Lock&nbsp;&amp;&nbsp;Mercer
              </h3>
              <ol>
                {notes.map((note) => (
                  <li key={note.href}>
                    <a href={note.href} rel="noopener" target="_blank">
                      <strong>{note.title}</strong>
                      <i aria-hidden="true">↗</i>
                      <span>{note.line}</span>
                    </a>
                  </li>
                ))}
              </ol>
              <a className="all" href={`${lockAndMercer.url}/notes`} rel="noopener" target="_blank">
                All studio notes <span aria-hidden="true">↗</span>
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* ---------- record ---------- */}
      <section className="sec" id="record" data-section="record" aria-labelledby="record-h">
        <div className="wrap">
          <div className="rec">
            <div className="rec__side">
              <p className="sh__k mono">
                <b>04</b> Record
              </p>
              <h2 id="record-h">Record</h2>
              <p className="rec__i">
                From a 2018 internship at Procter &amp; Gamble to platform engineering. Studied{' '}
                {education.degreeShort} at {education.institutionShort}, {education.year}.
              </p>
              <div className="rec__trace rv" aria-hidden="true">
                <svg viewBox="0 0 400 240" preserveAspectRatio="none">
                  <path
                    className="tr-grid"
                    d="M0 40H400M0 80H400M0 120H400M0 160H400M0 200H400"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    className="tr-path"
                    id="trace"
                    d="M0 214H40V186H90V150H150V150H190V122H250V92H310V58H350V40H400"
                    vectorEffect="non-scaling-stroke"
                    pathLength={1}
                  />
                </svg>
                <span className="mono">Illustration · not to scale</span>
              </div>
            </div>
            <ol className="timeline">
              {record.map((row) => (
                <li key={`${row.org}-${row.years}`} className={`${row.current ? 'cur ' : ''}rv`}>
                  {/* The spaces keep the row's text readable for crawlers and
                      AI extractors; the grid ignores them. */}
                  <span className="when">{row.years}</span>{' '}
                  <span className="dot" aria-hidden="true" />
                  <span className="org">{row.org}</span>{' '}
                  <span className="role">{row.role}</span>{' '}
                  <span className="where">{row.location}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- built elsewhere ---------- */}
      <section className="sec" id="elsewhere" data-section="elsewhere" aria-labelledby="else-h">
        <div className="wrap">
          <div className="sh sh--band">
            <p className="sh__k mono">
              <b>05</b> Elsewhere
            </p>
            <h2 id="else-h">Built elsewhere</h2>
            <p className="sh__i">
              Client sites from my agency years, one product and two open-source tools. I worked on
              these. I don&rsquo;t run them.
            </p>
          </div>
          <p className="swipe mono" aria-hidden="true">
            {ELSEWHERE.length} entries · swipe
          </p>
          <ul className="else">
            {ELSEWHERE.map((item, i) => (
              <li key={item.name}>
                <p className="t mono">
                  <b>{item.tag}</b>
                  <span>E.{two(i + 1)}</span>
                </p>
                <h3>{item.name}</h3>
                <p>{item.line}</p>
                <p className="lk">
                  {item.links.map((l) => (
                    <a key={l.href} href={l.href} rel="noopener" target="_blank">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- photographs ---------- */}
      <section className="sec" id="photographs" data-section="photographs" aria-labelledby="photos-h">
        <div className="wrap">
          <div className="ph-head">
            <h2 id="photos-h">Photographs</h2>
            <p className="mono">
              <b>06</b> · {photographs.length} frames
            </p>
          </div>
          <div className="ph">
            {PHOTO_ORDER.map(({ src, cls, sizes }, n) => {
              const photo = photographs.find((p) => p.src === src)
              if (!photo) return null
              return (
                <figure key={src} className={`${cls} rv`}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={sizes}
                  />
                  <figcaption className="mono">
                    {two(n + 1)} · {photo.caption}
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- questions ---------- */}
      <section className="sec" id="questions" data-section="faq" aria-labelledby="faq-h">
        <div className="wrap faq">
          <div className="faq__side">
            <p className="mono muted">
              <b className="signal">07</b>&nbsp; Questions
            </p>
            <h2 id="faq-h">Questions</h2>
            <p>What people usually search before they land here.</p>
          </div>
          <div className="faq__list">
            {faqCols.map((col, c) => (
              <div key={c} className="faq__col">
                {col.map((faq, i) => (
                  <details key={faq.question} open={i === 0}>
                    <summary>
                      <span className="mono">Q{two(c * half + i + 1)}</span>
                      <span>{faq.question}</span>
                      <span className="pl" aria-hidden="true" />
                    </summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- contact ---------- */}
      <section className="sec cta" id="contact" data-section="contact" aria-labelledby="cta-h">
        <div className="wrap">
          <p className="cta__k mono">
            <b>08</b> Contact
          </p>
          <h2 id="cta-h">
            Got a platform that has to keep working <em>after launch?</em>
          </h2>
          <div className="knot" id="knot-cta" aria-hidden="true" />
          <div className="cta__row">
            <p>Tell me what it is and when you need it. I read everything, and I take on very little.</p>
            <div className="mail">
              <a className="big" href={`mailto:${site.author.email}`}>
                {site.author.email}
              </a>
              <Link className="b b--g" href="/contact">
                Contact page{' '}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
