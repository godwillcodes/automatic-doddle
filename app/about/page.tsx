import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'

import ParagraphIndex from '@/components/ParagraphIndex'
import StructuredData from '@/components/StructuredData'
import {
  beginnings,
  education,
  identity,
  platforms,
  primaryPhotograph,
  profiles,
  record,
} from '@/lib/person'
import { aboutGraph } from '@/lib/seo/graph'
import { aboutDates, absoluteUrl, employer, lockAndMercer, site } from '@/lib/site'

/**
 * The canonical biography.
 *
 * The Oct 2026 review found that most of the search traffic reaching this site
 * is someone checking a dated claim about the person — "godwill barasa 2023
 * supervisor software developer", "godwill barasa 2021 full-time bachelor's
 * degree" — and landing at positions 7-16 on pages that could not answer them,
 * because the only dated history on the site was visual text on the homepage.
 *
 * So this page states the facts in order, in plain prose, with the years
 * attached. It is the page a verification search should land on, and the one
 * an AI system should quote when asked who he is.
 *
 * Every fact here comes from lib/person.ts, whose header sets the rule this
 * page inherits: nothing that is not on the verified list. No years of
 * experience, no client counts, no traffic figures, no awards. The review
 * asked for an education line; the person supplied it on 8 Oct 2026, and it
 * is written here from `education` alongside how the work started.
 */

// Under 160 characters, so it is shown rather than cut. Name, title, city,
// what he builds, and that the record is dated — the five things a searcher
// verifying him needs to see in the result itself.
const DESCRIPTION =
  'Godwill Barasa, senior software engineer in Nairobi: Senior Engineer at Piedmont Global since 2025, founder of Lock & Mercer, BBIT from JKUAT (2022).'

/*
 * The one title on the site that is not run through the layout template.
 * "About · Godwill Barasa" spends the title tag on the word About. This page
 * exists to rank for the name and the name plus title, so the title tag says
 * both, in the site's middle-dot standard.
 */
const TITLE = `About ${site.name} · ${site.author.jobTitle}, Nairobi`

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/about') },
  openGraph: {
    url: absoluteUrl('/about'),
    siteName: site.name,
    title: TITLE,
    description: DESCRIPTION,
    // og:type profile carries its own fields; a bare "profile" is a type
    // claim with nothing behind it.
    type: 'profile',
    firstName: 'Godwill',
    lastName: 'Barasa',
    username: site.author.alternateName[0],
    images: [
      { url: absoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: site.name },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [absoluteUrl('/opengraph-image')],
    title: TITLE,
    description: DESCRIPTION,
  },
}

/**
 * Joins a list into running prose. The serial comma is not optional here: one
 * of the areas is "Trust and verification systems", so without it the sentence
 * ends "technical SEO and trust and verification systems".
 */
function formatDay(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Nairobi',
  })
}

function sentenceList(items: readonly string[]): string {
  const lowered = items.map((a) => `${a.charAt(0).toLowerCase()}${a.slice(1)}`)
  if (lowered.length < 2) return lowered.join('')
  return `${lowered.slice(0, -1).join(', ')}, and ${lowered[lowered.length - 1]}`
}

/** One rail entry per biography paragraph, in order. */
const PARAGRAPHS = [
  { id: 'p-1', label: 'Now' },
  { id: 'p-2', label: 'Four platforms' },
  { id: 'p-3', label: 'Running them' },
  { id: 'p-4', label: 'Areas' },
  { id: 'p-5', label: 'Writing' },
  { id: 'p-6', label: 'Beginnings and degree' },
  { id: 'p-7', label: 'Team lead, 2023' },
  { id: 'p-8', label: 'Earlier work and stack' },
]

export default function AboutPage() {
  const current = record[0]
  const first = record[record.length - 1]
  const led = record.find((r) => r.role.startsWith('Team Lead'))

  return (
    <>
      <StructuredData graph={aboutGraph(`About ${site.name}`, DESCRIPTION)} />

      {/* ---------- the statement ---------- */}
      <section className="hero ab-hero" data-section="hero" aria-labelledby="about-h">
        <div className="wrap">
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="eyebrow mono rise">
                <span className="tick" aria-hidden="true" />
                <b>About</b>
                <span aria-hidden="true">·</span>
                <span>Biography and dated record</span>
              </p>
              {/* The space between the spans is load-bearing: without it the
                  H1's text reads "GodwillBarasa". */}
              <h1 className="h1" id="about-h">
                <span>Godwill</span> <span>Barasa</span>
              </h1>
              <p className="hero-display">
                {site.author.jobTitle} in <em>Nairobi, Kenya.</em>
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
                <figcaption className="mono">
                  <span>{primaryPhotograph.caption}</span>
                  <span>Portrait</span>
                </figcaption>
                <span className="corner tl" aria-hidden="true" />
                <span className="corner br" aria-hidden="true" />
              </figure>
              <p className="illus-note mono">Illustration · scan lines, not data</p>
            </div>
          </div>

          {/*
           * The identity sheet: the facts a verification search asks for,
           * stated once, plainly, above the fold. Roles, years, the employer
           * and the degree are read from lib/site.ts and lib/person.ts; the
           * city and the studio match the summary and FAQs there.
           */}
          <h2 className="vh" id="glance-h">
            At a glance
          </h2>
          <div className="ab-sheet rise d3">
          <p className="chan mono" aria-hidden="true">
            <b>Identity sheet</b>
            <span>Updated {formatDay(aboutDates.modified)} · source: the dated record</span>
          </p>
          <dl className="ab-id">
            <div>
              <dt className="mono">Stack</dt>
              <dd>
                {identity.stack.slice(0, 3).join(' · ')}{' '}
                <small>{identity.stack.slice(3).join(' · ')}</small>
              </dd>
            </div>
            <div>
              <dt className="mono">Based</dt>
              <dd>
                Nairobi, Kenya <small>EAT · UTC+3</small>
              </dd>
            </div>
            <div>
              <dt className="mono">Now</dt>
              <dd>
                <span className="live-dot" aria-hidden="true" />
                {current.role} at {current.org}
                {current.start ? <small>since {current.start} · remote</small> : null}
              </dd>
            </div>
            <div>
              <dt className="mono">Founded</dt>
              <dd>
                Lock&nbsp;&amp;&nbsp;Mercer <small>venture studio, Nairobi</small>
              </dd>
            </div>
            {led ? (
              <div>
                <dt className="mono">Led</dt>
                <dd>
                  {led.role}, {led.org} <small>{led.years}</small>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="mono">Education</dt>
              <dd>
                <abbr title={education.degree}>{education.degreeShort}</abbr>,{' '}
                <abbr title={education.institution}>{education.institutionShort}</abbr>{' '}
                <small>{education.year}</small>
              </dd>
            </div>
            <div>
              <dt className="mono">First engineering role</dt>
              <dd>
                {first.role}, {first.org} <small>{first.years}</small>
              </dd>
            </div>
            <div>
              <dt className="mono">Publishes as</dt>
              <dd>
                {site.author.alternateName[0]} <small>GitHub · LinkedIn</small>
              </dd>
            </div>
          </dl>
          </div>
        </div>
      </section>

      {/* ---------- the biography ---------- */}
      <section className="sec" id="biography" data-section="reading" aria-labelledby="bio-h">
        <div className="wrap ab-bio">
          <div className="ab-bio__side">
            <p className="sh__k mono">
              <b>01</b> Biography
            </p>
            <h2 id="bio-h">Biography</h2>
            <p className="muted">
              Names, roles and years match the dated record below.
            </p>
            <ParagraphIndex items={PARAGRAPHS} />
          </div>
          <div className="ab-prose">
            {/* The first paragraph is written to be quoted on its own: name,
                title, city, employer with year, what he founded, what he
                built. An AI answering "who is Godwill Barasa" should need
                nothing past the first full stop of the second sentence. */}
            <p id="p-1">
              Godwill Barasa is a {site.author.jobTitle.toLowerCase()} based in
              Nairobi, Kenya. Since 2025 he has been {record[0].role} at{' '}
              <a href={employer.url} rel="noopener" target="_blank">
                {employer.name}
              </a>{' '}
              in {employer.locality}, Virginia, working remotely from Nairobi, and he is
              the founder of{' '}
              <a href={lockAndMercer.url} rel="noopener" target="_blank">
                Lock&nbsp;&amp;&nbsp;Mercer
              </a>
              , a venture studio in Nairobi where he runs technology. He builds and
              operates web platforms for Kenyan audiences, and most of this site is
              about the operating.
            </p>
            <p id="p-2">
              Four platforms carry his work. {platforms[0].name} is a property platform
              for Kenya, owned and operated by the studio, where agent standing is
              computed from the expiry date on a practising certificate so a badge
              cannot outlive the credential behind it. {platforms[1].name}, an
              independent Kenyan business publication, he rebuilt as a server-rendered
              newsroom and moved across on a redirect map verified against production.{' '}
              {platforms[2].name}, a radio station across Western Kenya and the North
              Rift, came off WordPress onto a site that reads on-air state from the
              broadcast itself. {platforms[3].name}, the Consumers Federation of Kenya,
              was rebuilt to load well on the connections its readers have.
            </p>
            <p id="p-3">
              Running these platforms has shaped how he builds them. On SpaceYako no
              money moves between users, so there is no escrow and no deposit dispute
              to handle. On Business Report the migration counted as finished only when
              every indexed URL resolved or redirected on the live site. After the
              cutover the certificate renewal lapsed, and the site looked down from
              outside while mail stayed up. Certificate issuance is now part of the
              cutover itself.
            </p>
            <p id="p-4">
              {/* Only the first letter is lowered. A blanket toLowerCase turned
                  "newsroom CMS" into "newsroom cms" and "Technical SEO" into
                  "technical seo", which is the kind of detail this page exists
                  to get right. */}
              The work covers {sentenceList(identity.areas)}.
            </p>
            <p id="p-5">
              He writes about the engineering underneath, mostly{' '}
              <Link href="/mpesa">
                M-Pesa and Safaricom&rsquo;s Daraja API
              </Link>
              , because in Kenya the payment rail is where platforms break. Those pieces
              are collected in <Link href="/blog">the engineering record</Link>. Shorter studio notes on
              migrations, verification and image pipelines are published at{' '}
              <a href={`${lockAndMercer.url}/notes`} rel="noopener" target="_blank">
                Lock&nbsp;&amp;&nbsp;Mercer
              </a>
              .
            </p>
            <p id="p-6">
              The work started before the record does. He began as a domain
              reseller, and built websites for{' '}
              {beginnings.earlySites.slice(0, -1).join(', ')}, and{' '}
              {beginnings.earlySites[beginnings.earlySites.length - 1]}. Reselling led
              to an internship, the internship to a confirmed position, and the record
              below runs on from there. He holds a {education.degree} (
              {education.degreeShort}) from{' '}
              <a href={education.institutionUrl} rel="noopener" target="_blank">
                {education.institution}
              </a>{' '}
              ({education.institutionShort}), completed in {education.year}.
            </p>
            <p id="p-7">
              In 2023 his role at Belva Digital in Nairobi grew from fullstack
              engineering into technical leadership. As Team Lead he was responsible
              for a team of four software engineers while still building and shipping
              software himself: he coordinated the engineering work, reviewed code,
              guided technical and architecture decisions, mentored the engineers, and
              carried projects from requirements through delivery. He led the team
              until he left for Ogilvy in 2024.
            </p>
            <p id="p-8">
              His earlier work was at Ogilvy, Belva Digital, Legibra and
              Procter&nbsp;&amp;&nbsp;Gamble, set out with dates below. He works in{' '}
              {[...identity.stack.slice(0, -1)].join(', ')} and{' '}
              {identity.stack[identity.stack.length - 1]}.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- the dated record ---------- */}
      <section className="sec" id="record" data-section="record" aria-labelledby="record-h">
        <div className="wrap">
          <div className="rec">
            <div className="rec__side">
              <p className="sh__k mono">
                <b>02</b> Record
              </p>
              <h2 id="record-h">The record</h2>
              <p className="rec__i">
                Confirmed row by row. Dates are years, which is the precision the record
                establishes.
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

      {/* ---------- elsewhere ---------- */}
      <section className="sec" id="elsewhere" data-section="elsewhere" aria-labelledby="el-h">
        <div className="wrap">
          <div className="sh sh--band">
            <p className="sh__k mono">
              <b>03</b> Elsewhere
            </p>
            <h2 id="el-h">The same person, elsewhere</h2>
            <p className="sh__i">
              Profiles on other sites, all of them his. Each is also named in this site&rsquo;s
              structured data.
            </p>
          </div>
          <ul className="ab-profiles">
            {profiles.map((p, i) => (
              <li key={p.href} className="rv">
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

      {/* ---------- contact ---------- */}
      <section className="sec cta" data-section="contact" aria-labelledby="about-cta-h">
        <div className="wrap">
          <p className="cta__k mono">
            <b>04</b> Contact
          </p>
          <h2 id="about-cta-h">
            Something to check, or <em>something to build?</em>
          </h2>
          <div className="knot" id="knot-cta" aria-hidden="true" />
          <div className="cta__row">
            <p>
              Email goes straight to him. For work with the studio, start at{' '}
              <a href={lockAndMercer.url} rel="noopener" target="_blank">
                Lock&nbsp;&amp;&nbsp;Mercer
              </a>
              .
            </p>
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
