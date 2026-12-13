'use client'

import { useEffect, useRef, useState } from 'react'

import { site } from '@/lib/site'

export default function NewsletterCTA() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const okRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (status === 'success') okRef.current?.focus()
  }, [status])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (status === 'loading') return
    const company = String(
      new FormData(event.currentTarget as HTMLFormElement).get('hp_url') ?? ''
    )
    if (!email.includes('@')) {
      setStatus('error')
      return
    }

    setStatus('loading')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: 'newsletter', email: email.trim(), company }),
      })
      if (!response.ok) throw new Error('failed')
      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <aside aria-labelledby="nl-h" className="ar-news">
      <p className="chan mono">
        <b>Field notes</b>
        <span>By email</span>
      </p>
      {/* A paragraph, not a heading: this sits inside the article and
          must not join its outline. */}
      <p id="nl-h" className="ar-news__h">
        New pieces, when they are written.
      </p>

      {status === 'success' ? (
        <p className="ar-news__ok" tabIndex={-1} ref={okRef}>
          <i className="live-dot" aria-hidden="true" /> You&rsquo;re on the list.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="ar-news__f">
          {/* Honeypot: hidden from people, tempting to bots. Named so
              autofill leaves it alone. */}
          <input
            type="text"
            name="hp_url"
            tabIndex={-1}
            autoComplete="new-password"
            aria-hidden="true"
            className="hidden"
          />
          <label htmlFor="newsletter-email" className="vh">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={status === 'loading'}
            placeholder="you@example.com"
            aria-invalid={status === 'error' || undefined}
            aria-describedby="nl-note"
          />
          <button type="submit" aria-disabled={status === 'loading'} className="b b--p">
            {status === 'loading' ? 'Sending…' : 'Subscribe'}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </button>
        </form>
      )}

      {/* The footnote matches what /api/contact actually does: the address is
          written to this site's own Sanity dataset and nothing sends to it
          automatically. */}
      {/* One live region, mounted from the start, so changes are announced. */}
      <p className="vh" role="status">
        {status === 'success'
          ? 'Subscribed.'
          : status === 'error'
            ? 'That did not go through. Check the address and try again.'
            : ''}
      </p>
      {status === 'error' ? (
        <p className="ar-news__note err" id="nl-note">
          That didn&rsquo;t go through. Check the address and try again.
        </p>
      ) : (
        <p className="ar-news__note mono" id="nl-note">
          Your address is kept on my own list.{' '}
          <a href={`mailto:${site.author.email}?subject=Remove%20me%20from%20the%20list`}>
            Email me
          </a>{' '}
          and I&rsquo;ll remove it.
        </p>
      )}
    </aside>
  )
}
