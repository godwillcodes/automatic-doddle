'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'

import { anchorFor, type DarajaCode } from '@/lib/mpesa'

/**
 * The filter over the code reference.
 *
 * Client-side and nothing else: the whole table is in the server-rendered HTML
 * before this mounts, so every code is crawlable, linkable and readable with
 * JavaScript off. The input only hides rows — it never fetches, and it is the
 * only interactive element on the page, which is what keeps the route's JS
 * cost near zero.
 *
 * Filtering matches the code, the meaning and the cause, because people arrive
 * here having searched either a number they saw in a log or a phrase they saw
 * in a response body.
 */
export default function CodeTable({ codes }: { codes: DarajaCode[] }) {
  const [q, setQ] = useState('')
  // Marks where the sticky filter sits in the flow. When the reader types
  // while scrolled into the list, the list shrinks; scrolling back here keeps
  // the matches in view instead of above the screen.
  const anchor = useRef<HTMLDivElement>(null)
  const onFilter = (value: string) => {
    setQ(value)
    const el = anchor.current
    if (el && el.getBoundingClientRect().top < 0) {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64 })
    }
  }

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return codes
    return codes.filter((c) =>
      `${c.code} ${c.meaning} ${c.cause}`.toLowerCase().includes(needle)
    )
  }, [codes, q])

  return (
    <>
      <div ref={anchor} aria-hidden="true" />
      <div className="co-codefilter">
        <label htmlFor="code-filter" className="meta">
          Filter codes
        </label>
        <input
          id="code-filter"
          type="search"
          value={q}
          onChange={(e) => onFilter(e.target.value)}
          placeholder="Code or phrase, e.g. 1032"
          autoComplete="off"
          spellCheck={false}
        />
        <span className="meta co-codecount" role="status">
          {filtered.length ? `${filtered.length} of ${codes.length} codes shown` : 'No codes match'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="co-detail">
          No code matches “{q}”. If you have hit one that is not here,{' '}
          <Link href="/contact">tell me</Link>: this list is the codes I have actually seen.
        </p>
      ) : null}

      {/* The list's own heading, so each code's h3 sits under it rather than
          under whichever panel came before. */}
      <h2 className="vh">All {codes.length} codes</h2>
      {filtered.length ? (
      <ol className="co-codelist">
        {filtered.map((c) => (
          <li key={c.code} id={anchorFor(c.code)} className="co-code">
            <div className="co-code-head">
              <code className="co-code-num">{c.code}</code>
              <span className="meta">
                {c.family === 'result' ? 'ResultCode · callback' : 'errorCode · response'}
              </span>
              {/* 0 is success: "retry will not help" would read as a failure. */}
              {c.code === '0' ? (
                <span className="co-pill done">Payment complete</span>
              ) : (
                <span className={c.retryable ? 'co-pill retry' : 'co-pill'}>
                  {c.retryable ? 'Retry can help' : 'Retry will not help'}
                </span>
              )}
              {/* A per-code anchor, so a Stack Overflow answer can link the exact row. */}
              <a
                className="co-code-anchor meta"
                href={`#${anchorFor(c.code)}`}
                aria-label={`Link to code ${c.code}`}
              >
                #
              </a>
            </div>
            {/* The code is in the heading text too: it is what people search. */}
            <h3 className="co-code-meaning">
              <span className="vh">{c.code}: </span>
              {c.meaning}
            </h3>
            <dl className="co-code-body">
              <dt className="meta">What causes it</dt>
              <dd>{c.cause}</dd>
              <dt className="meta">What to do</dt>
              <dd>{c.action}</dd>
              <dt className="meta">Attested</dt>
              <dd className="co-detail">{c.attested}</dd>
            </dl>
          </li>
        ))}
      </ol>
      ) : null}
    </>
  )
}
