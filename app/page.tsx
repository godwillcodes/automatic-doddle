import type { Metadata } from 'next'
import Image from 'next/image'

import HeroGallery from '@/components/HeroGallery'
import StructuredData from '@/components/StructuredData'
import WritingSection from '@/components/WritingSection'
import { homeGraph } from '@/lib/seo/graph'
import { faqs, primaryPhotograph, record } from '@/lib/person'
import { getAllPosts } from '@/lib/sanity/queries'
import { absoluteUrl, lockAndMercer, site } from '@/lib/site'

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
        Agent verification is read from the <b>expiry date on the practising certificate</b>, so
        the badge comes off on the day the certificate lapses.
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
        The migration was signed off on the <b>verified redirect map</b>: every legacy URL resolves
        or redirects on the live site, so a decade of archive kept its search history.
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
        Now-playing and on-air state come <b>straight from the broadcast stream</b>.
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
      'The Consumers Federation of Kenya, rebuilt for readers on whatever connection they have.',
    detail: (
      <>
        The <b>performance budget is set and measured on a 3G connection</b>, which is closer to how
        COFEK&apos;s readers browse than office wifi or a desktop Lighthouse score.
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
      'Kenya\u2019s largest telco and the home of M-Pesa. I worked on its public website during my agency years.',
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
      'Image compression that binary-searches the quality setting for the smallest file that still looks right. Built with Next.js and Sharp.',
    links: [
      { href: 'https://exact80.vercel.app', label: 'Live app' },
      { href: 'https://github.com/godwillcodes/PixelPress', label: 'Source' },
    ],
  },
  {
    name: 'WP Site Performance Tracker',
    tag: 'Open source · PHP',
    line:
      'Runs scheduled Lighthouse audits on a WordPress site, collects Core Web Vitals from real visitors, and reports the two side by side.',
    links: [{ href: 'https://github.com/godwillcodes/WPSitePerformanceTracker', label: 'Source' }],
  },
  {
    name: 'Co-operative Bank of Kenya',
    tag: 'Client',
    line: 'The public website of one of Kenya\u2019s largest banks, from the same agency years.',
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
              I build and run web platforms in Kenya.
            </p>
          </div>

          <div className="co-hero-body">
            <div className="co-hero-copy">
              <p>
                The four platforms below are all live, and I still handle their incidents.
              </p>
              <p>
                I&rsquo;m Senior Engineer, Web Platform at{' '}
                <a className="co-inline" href="#record">
                  Piedmont Global
                </a>
                , and I founded{' '}
                {/* His page at the studio, not the studio's home page. This is the
                    most prominent contextual link between the two sites, and the
                    page about him is the one that needs the vote to rank for his
                    name; the studio home is already linked from the work below. */}
                <a
                  className="co-inline"
                  href={lockAndMercer.teamProfile}
                  rel="noopener"
                  target="_blank"
                >
                  Lock&nbsp;&amp;&nbsp;Mercer
                </a>
                , the Nairobi studio that owns SpaceYako. I work in TypeScript and Node, on
                Postgres and MySQL. Most of the hard problems come from{' '}
                <span className="whitespace-nowrap">M-Pesa</span>, radio broadcast feeds and readers
                on low-bandwidth connections.
              </p>
            </div>

            <div className="co-actions">
              <a className="co-btn primary" href="#operating">
                See what is running <span className="arw" aria-hidden="true">→</span>
              </a>
              <a className="co-btn" href={`mailto:${site.author.email}`}>
                Email me
              </a>
              <span className="meta">Availability: extremely selective</span>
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
              Each one links to the live site and to its case study.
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
            note="Client sites from agency work, a product, and open source. I worked on these; I don’t run them."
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
          <SectionHead
            title="Photographs"
            note="Five photographs. The first is the portrait used across this site."
          />
          <HeroGallery />
        </section>

        {/* ---------- questions ---------- */}
        <section className="co-section co-faq" id="questions">
          <SectionHead
            title="Questions"
            note="The questions that most often bring people here from search."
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
