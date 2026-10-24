import Link from 'next/link'

/**
 * The writing block: six pieces from this site, and the studio notes beside
 * them as a separate, labelled list.
 *
 * Provenance is carried by position and a heading rather than by card
 * styling: the left column is this site, the right column is Lock & Mercer,
 * and every right-hand link says so with an outbound arrow. Two lists of
 * text with ruled rows — no boxes, so an odd count can never leave one
 * stranded on its own line.
 */

export interface OwnPost {
  slug: string
  title: string
  excerpt: string
  readingTime: number
  category: string
}

interface LmNote {
  slug: string
  n: string
  title: string
  line: string
}

/** The studio notes, with their real slugs — verified against the L&M repo. */
const LM_NOTES: LmNote[] = [
  {
    slug: 'redirect-map-is-the-deliverable',
    n: '01',
    title: 'The redirect map is the deliverable',
    line: 'Signing off a migration only when every old URL resolves or redirects on the live site.',
  },
  {
    slug: 'mpesa-phone-numbers-are-personal-data',
    n: '02',
    title: 'M-Pesa phone numbers are personal data',
    line: 'The phone number on a payment identifies a person, and needs handling to match.',
  },
  {
    slug: 'a-badge-is-worth-what-removes-it',
    n: '03',
    title: 'A badge is only worth what removes it',
    line: 'Why a verification badge needs a way to come off by itself.',
  },
  {
    slug: 'the-cutover-runbook',
    n: '04',
    title: 'The cutover runbook nobody writes',
    line: 'DNS, certificates and mail, in the order that keeps a business trading.',
  },
  {
    slug: 'paying-twice-to-resize-the-same-image',
    n: '05',
    title: 'You are paying twice to resize the same image',
    line: 'Where image pipelines duplicate work, and what it costs per month.',
  },
  {
    slug: 'a-station-site-should-know-if-its-on-air',
    n: '06',
    title: 'A station site should know if it is on air',
    line: 'Reading broadcast state so the website cannot contradict the transmitter.',
  },
  {
    slug: 'building-for-the-connection-people-actually-have',
    n: '07',
    title: 'Building for the connection people actually have',
    line: 'Designing for the median Kenyan mobile connection.',
  },
]

export default function WritingSection({ posts, total }: { posts: OwnPost[]; total: number }) {
  return (
    <div className="co-writing">
      <div>
        <ol className="co-posts">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link className="co-post" href={`/blog/${post.slug}`}>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <span className="co-post-foot meta">
                  <span>{post.category}</span>
                  <span>{post.readingTime} min read</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="co-writing-more">
          <Link className="co-btn" href="/blog">
            Read all {total} pieces <span className="arw" aria-hidden="true">→</span>
          </Link>
        </p>
      </div>

      <aside className="co-notes" aria-labelledby="studio-notes">
        <div className="co-notes-head">
          <h3 id="studio-notes">Studio notes</h3>
          <p className="meta">Shorter pieces, published at Lock &amp; Mercer.</p>
        </div>
        <ol>
          {LM_NOTES.map((note) => (
            <li key={note.slug}>
              <a
                className="co-note"
                href={`https://www.lockandmercer.com/notes/${note.slug}`}
                rel="noopener"
                target="_blank"
              >
                <span className="co-note-title">{note.title}</span>
                <span className="arw up" aria-hidden="true">↗</span>
                <span className="co-note-line">{note.line}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="co-notes-foot">
          <a
            className="co-lnk"
            href="https://www.lockandmercer.com/notes"
            rel="noopener"
            target="_blank"
          >
            All studio notes <span className="arw up" aria-hidden="true">↗</span>
          </a>
        </p>
      </aside>
    </div>
  )
}
