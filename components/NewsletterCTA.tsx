'use client'

import { useState } from 'react'

export default function NewsletterCTA() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.includes('@')) {
      setStatus('error')
      return
    }

    setStatus('loading')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: 'newsletter', email }),
      })
      if (!response.ok) throw new Error('failed')
      setStatus('success')
      setEmail('')
    } catch {
      setStatus('error')
    }
  }

  return (
    <aside
      aria-label="Newsletter"
      className="mt-14 rounded-[8px] border border-rule bg-paper-2 p-[clamp(20px,3vw,32px)]"
    >
      <p className="text-[1.0625rem] font-semibold tracking-[-0.01em]">New field notes, by email</p>

      {status === 'success' ? (
        <p className="prose-body mt-4" role="status">
          You&rsquo;re subscribed.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex max-w-md flex-wrap items-center gap-3">
          {/* Honeypot: hidden from people, tempting to bots. */}
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === 'loading'}
            placeholder="you@example.com"
            className="min-h-11 min-w-0 flex-1 basis-56 rounded-full border border-rule-dk bg-paper px-4 text-base text-ink placeholder:text-faint focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="co-btn primary shrink-0"
          >
            {status === 'loading' ? 'Sending…' : 'Subscribe'}
          </button>
        </form>
      )}

      {/* The footnote matches what /api/contact actually does: the address is
          written to this site's own Sanity dataset and nothing sends to it
          automatically. */}
      {status === 'error' ? (
        <p className="meta mt-3 text-alert" role="alert">
          That didn&apos;t go through — check the address and try again.
        </p>
      ) : (
        <p className="meta mt-3">
          Your address is kept on my own list. Email me and I&rsquo;ll remove it.
        </p>
      )}
    </aside>
  )
}
