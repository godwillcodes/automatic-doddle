import type { Metadata } from 'next'
import Image from 'next/image'

import HeroGallery from '@/components/HeroGallery'
import StructuredData from '@/components/StructuredData'
import WritingSection from '@/components/WritingSection'
import { homeGraph } from '@/lib/seo/graph'
import { faqs, primaryPhotograph, record } from '@/lib/person'
import { getAllPosts } from '@/lib/sanity/queries'
import { absoluteUrl, site } from '@/lib/site'

/**
 * The homepage. One argument, made in order: who he is, what he runs, what he
 * has written, where he has worked, what he built for others, what he looks
 * like, and the questions people search before they get in touch.
 *
 * Everything is set as ruled lists on one grid rather than as cards, so the
 * page reads like a well-kept record and no count of items can leave one
 * stranded. Nothing animates on scroll; the content is simply there.
 */
export const revalidate = 3600

export const metadata: Metadata = {
  alternates: { canonical: absoluteUrl('/') },
}

interface Platform {
  name: string
  summary: string
  detail: React.ReactNode
  stack: string[]
  url: string
  urlLabel: string
  caseStudy?: { href: string; label: string }
}

const PLATFORMS: Platform[] = [
  {
    name: 'SpaceYako',
    summary:
      'A property marketplace for Kenya where agents pay to list, seekers never pay, and no money moves between users.',
    detail: (
      <>
        Verification is keyed to the <b>expiry date on an agent&apos;s practising certificate</b> —
        the badge removes itself when the certificate lapses, so nobody has to remember to revoke
        it.
      </>
    ),
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'M-Pesa Daraja'],
    url: 'https://www.spaceyako.com',
    urlLabel: 'spaceyako.com',
    caseStudy: {
      href: 'https://www.lockandmercer.com/ventures/spaceyako',
      label: 'Venture page',
    },
  },
  {
    name: 'Business Report',
    summary: 'An independent Kenyan business publication, rebuilt as a server-rendered newsroom.',
    detail: (
      <>
        The deliverable on that migration was not the design — it was the{' '}
        <b>verified redirect map</b>. Every legacy URL resolves, so a decade of archive kept its
        search history.
      </>
    ),
    stack: ['Next.js', 'Sanity', 'ISR', 'Redirect mapping'],
    url: 'https://www.businessreport.co.ke',
    urlLabel: 'businessreport.co.ke',
    caseStudy: {
      href: 'https://www.lockandmercer.com/work/business-report',
      label: 'Case study',
    },
  },
  {
    name: 'Khendo FM',
    summary: 'A radio station broadcasting across Western Kenya and the North Rift.',
    detail: (
      <>
        The site reads <b>on-air state and now-playing from the broadcast itself</b>, so the page
        and the transmitter never disagree about what is happening.
      </>
    ),
    stack: ['Next.js', 'Sanity', 'Stream metadata', 'Edge cache'],
    url: 'https://www.khendofm.co.ke',
    urlLabel: 'khendofm.co.ke',
    caseStudy: { href: 'https://www.lockandmercer.com/work/khendo-fm', label: 'Case study' },
  },
  {
    name: 'COFEK',
    summary:
      'The Consumers Federation of Kenya — a rebuild for an audience that arrives on whatever connection it has.',
    detail: (
      <>
        Performance budget set against <b>the connection people actually have</b>, not the one the
        office wifi shows. Weight measured on 3G, not on a Lighthouse run.
      </>
    ),
    stack: ['Next.js', 'Sanity', 'Performance budgets', 'WCAG 2.1'],
    url: 'https://cofek.africa',
    urlLabel: 'cofek.africa',
    caseStudy: { href: 'https://www.lockandmercer.com/work/cofek', label: 'Case study' },
  },
]

interface ElsewhereItem {
  name: string
  tag: string
  line: string
  links: { href: string; label: string }[]
}

/**
 * Work that is not on my pager: client sites from the agency years, a
 * product I contribute to, and open source. Every URL verified live before
 * it earned a card; joinstartup.africa was dropped from this list when the
 * lapsed domain turned out to redirect to a gambling site.
 */
const ELSEWHERE: ElsewhereItem[] = [
  {
    name: 'Safaricom',
    tag: 'Client',
    line:
      'Kenya\u2019s largest telco and the home of M-Pesa \u2014 web engineering on the public estate during the agency years.',
    links: [{ href: 'https://www.safaricom.co.ke/', label: 'safaricom.co.ke' }],
  },
  {
    name: 'Safaricom Newsroom',
    tag: 'Client',
    line: 'The telco\u2019s press and stories platform, publishing daily.',
    links: [{ href: 'https://newsroom.safaricom.co.ke/', label: 'newsroom.safaricom.co.ke' }],
  },
  {
    name: 'PixelPress',
    tag: 'Open source · TypeScript',
    line:
      'Image compression that binary-searches quality until the file is as small as the eye allows. Next.js and Sharp.',
    links: [
      { href: 'https://exact80.vercel.app', label: 'Live app' },
      { href: 'https://github.com/godwillcodes/PixelPress', label: 'Source' },
    ],
  },
  {
    name: 'WP Site Performance Tracker',
    tag: 'Open source · PHP',
    line:
      'Performance governance for WordPress: scheduled Lighthouse audits in the lab, web-vitals from real visitors, one report.',
    links: [{ href: 'https://github.com/godwillcodes/WPSitePerformanceTracker', label: 'Source' }],
  },
  {
    name: 'Co-operative Bank of Kenya',
    tag: 'Client',
    line: 'The public banking site of one of Kenya\u2019s largest banks — engineering from the agency years.',
    links: [{ href: 'https://www.co-opbank.co.ke/', label: 'co-opbank.co.ke' }],
  },
  {
    name: 'Co-op Diaspora Banking',
    tag: 'Client',
    line: 'The bank\u2019s arm for Kenyans banking from abroad.',
    links: [{ href: 'https://diaspora.co-opbank.co.ke/', label: 'diaspora.co-opbank.co.ke' }],
  },
  {
    name: 'Axis AI',
    tag: 'Product',
    line: 'A unified AI workspace: engagement, social content, learning and productivity under one roof.',
    links: [{ href: 'https://myaxis.ai/', label: 'myaxis.ai' }],
  },
  {
    name: 'Belva Digital',
    tag: 'Agency',
    line: 'Three years here as a fullstack engineer — the marketing-technology agency\u2019s own site included.',
    links: [{ href: 'https://belvadigital.com/', label: 'belvadigital.com' }],
  },
  {
    name: 'GrowthLab',
    tag: 'Agency',
    line: 'A digital transformation agency\u2019s web presence.',
    links: [{ href: 'https://growthlab.digital/', label: 'growthlab.digital' }],
  },
  {
    name: 'Find Din Terapeut',
    tag: 'Client',
    line: 'A directory for finding a therapist, serving the whole of Denmark.',
    links: [{ href: 'https://finddinterapeut.dk/', label: 'finddinterapeut.dk' }],
  },
]

function SectionHead({ title, note }: { title: string; note: string }) {
  return (
    <div className="co-sec-head">
      <h2>{title}</h2>
      <p className="co-sec-note">{note}</p>
    </div>
  )
}

export default async function Home() {
  const posts = await getAllPosts()
  const featured = [...posts]
    .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
    .slice(0, 6)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      readingTime: p.readingTime,
      category: p.category.title,
    }))

  return (
    <>
      <StructuredData graph={homeGraph(faqs)} />

      <div className="co-wrap">
        {/* ---------- who ---------- */}
        <section className="co-hero" aria-labelledby="name">
          <div className="co-hero-intro">
            <p className="co-eyebrow">
              <span>Senior Software Engineer at Piedmont Global</span>
              <span className="sep" aria-hidden="true" />
              <span>Nairobi, Kenya</span>
            </p>

            <h1 id="name" className="co-name">
              Godwill Barasa
            </h1>

            <p className="co-thesis">
              I build web platforms in Kenya — and then I <em>run</em> them.
            </p>
          </div>

          <div className="co-hero-body">
            <div className="co-hero-copy">
              <p>
                Most engineers hand a repository over and leave. I stay on the pager. Everything
                below is in production right now, on infrastructure I still own the incidents for.
              </p>
              <p>
                Senior Engineer on the web platform at{' '}
                <a className="co-inline" href="#record">
                  Piedmont Global
                </a>
                , and founder of{' '}
                <a
                  className="co-inline"
                  href="https://www.lockandmercer.com"
                  rel="noopener"
                  target="_blank"
                >
                  Lock&nbsp;&amp;&nbsp;Mercer
                </a>
                , the Nairobi studio behind SpaceYako. TypeScript and Node across the stack;
                Postgres and MySQL underneath;{' '}
                <span className="whitespace-nowrap">M-Pesa</span>, broadcast feeds and low-bandwidth
                Kenya as the constraints that actually shape the work.
              </p>
            </div>

            <div className="co-actions">
              <a className="co-btn primary" href="#operating">
                See what is running <span className="arw" aria-hidden="true">→</span>
              </a>
              <a className="co-btn" href={`mailto:${site.author.email}`}>
                Email me
              </a>
              <span className="meta">Availability: selective</span>
            </div>
          </div>

          {/* 640px source, shown at 340px or less so it stays sharp on a 2x screen. */}
          <figure className="co-portrait">
            <Image
              src={primaryPhotograph.src}
              alt={primaryPhotograph.alt}
              width={640}
              height={640}
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 260px, 100vw"
              priority
            />
          </figure>
        </section>

        {/*
          * Four facts, each true without instrumentation. An earlier version
          * carried "All systems nominal" beside a pulsing dot with nothing
          * measuring it; put a status back only the day a real health check
          * stands behind it.
          */}
        <dl className="co-facts">
          <div className="co-fact">
            <dt className="meta">Based in</dt>
            <dd>
              Nairobi <small>EAT · UTC+3</small>
            </dd>
          </div>
          <div className="co-fact">
            <dt className="meta">Platforms in production</dt>
            <dd>4</dd>
          </div>
          <div className="co-fact">
            <dt className="meta">Pieces published here</dt>
            <dd>{posts.length}</dd>
          </div>
          <div className="co-fact">
            <dt className="meta">Shipping since</dt>
            <dd>2018</dd>
          </div>
        </dl>

        {/* ---------- in production ---------- */}
        <section className="co-section" id="operating" aria-labelledby="operating-h">
          <div className="co-sec-head">
            <h2 id="operating-h">In production</h2>
            <p className="co-sec-note">
              Four platforms on their own live domains — not case-study screenshots.
            </p>
          </div>
          <ol className="co-platforms">
            {PLATFORMS.map((p) => (
              <li key={p.name} className="co-platform">
                <div className="co-platform-id">
                  <h3>{p.name}</h3>
                  <p className="co-status">
                    <span className="co-dot" aria-hidden="true" />
                    Live
                  </p>
                </div>
                <div className="co-platform-body">
                  <p className="co-platform-summary">{p.summary}</p>
                  <p className="co-detail">{p.detail}</p>
                  <p className="co-stack">{p.stack.join(' · ')}</p>
                </div>
                <div className="co-platform-links">
                  <a className="co-lnk" href={p.url} rel="noopener" target="_blank">
                    {p.urlLabel} <span className="arw up" aria-hidden="true">↗</span>
                  </a>
                  {p.caseStudy ? (
                    <a
                      className="co-lnk muted"
                      href={p.caseStudy.href}
                      rel="noopener"
                      target="_blank"
                    >
                      {p.caseStudy.label} <span className="arw up" aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- writing ---------- */}
        <section className="co-section" id="writing">
          {/* Says "six of nineteen" out loud: the count below is everything
              published, so the section admits it is a selection. */}
          <SectionHead
            title="Writing"
            note={`Six of ${posts.length} pieces published here, with the shorter studio notes alongside.`}
          />
          <WritingSection posts={featured} total={posts.length} />
        </section>

        {/* ---------- record ---------- */}
        <section className="co-section" id="record">
          <SectionHead
            title="Record"
            note="Eight years of production work, agency through platform engineering."
          />
          <div className="co-ledger">
            {record.map((row) => (
              <div key={`${row.org}-${row.years}`} className={`co-row${row.current ? ' now' : ''}`}>
                <span className="yr meta">{row.years}</span>
                <span className="org">{row.org}</span>
                <span className="role">{row.role}</span>
                <span className="loc meta">{row.location}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- built elsewhere ---------- */}
        <section className="co-section" id="elsewhere">
          <SectionHead
            title="Built elsewhere"
            note="Client sites, agency years and open source. Not operated from here — the pager for these belongs to someone else."
          />
          <ul className="co-elsewhere">
            {ELSEWHERE.map((item) => (
              <li key={item.name} className="co-else">
                <div className="co-else-head">
                  <h3>{item.name}</h3>
                  <span className="meta meta-faint">{item.tag}</span>
                </div>
                <p>{item.line}</p>
                <div className="co-else-links">
                  {item.links.map((l) => (
                    <a key={l.href} className="co-lnk" href={l.href} rel="noopener" target="_blank">
                      {l.label} <span className="arw up" aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- photographs ---------- */}
        <section className="co-section" id="photographs">
          <SectionHead title="Photographs" note="The person behind the pager." />
          <HeroGallery />
        </section>

        {/* ---------- questions ---------- */}
        <section className="co-section co-faq" id="questions">
          <SectionHead
            title="Questions"
            note="Short answers to the things people actually search."
          />
          <div className="co-faq-list">
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>
                  <span>{faq.question}</span>
                  <span className="disc-mark" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="disclosure-body">
                  <div>
                    <p className="prose-body">{faq.answer}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
