'use client'

import { useState } from 'react'

import { profiles } from '@/lib/person'
import { site } from '@/lib/site'

const FIELD =
  'mt-2 w-full rounded-[8px] border border-rule-dk bg-paper px-4 py-3 text-base text-ink transition-colors placeholder:text-faint hover:border-stone focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60'

/**
 * The contact page: the closing statement first, the form as the quiet
 * secondary path. Submissions persist to Sanity via /api/contact; email
 * notification is additive.
 */
export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!formData.name || !formData.email || !formData.message) return

    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: 'contact', ...formData }),
      })
      if (!response.ok) throw new Error('submission failed')
      setStatus('sent')
      setFormData({ name: '', email: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <section aria-labelledby="contact-heading" className="co-wrap">
      <div className="sec-head rule-t">
        <p className="meta">
          <span className="meta-accent">Contact</span>
        </p>
      </div>

      <h1
        id="contact-heading"
        className="display max-w-4xl text-[clamp(2.5rem,6vw,4.5rem)] tracking-[-0.04em]"
      >
        One address. It reaches me.
      </h1>
      <p className="prose-body mt-6">
        This inbox is mine, separate from the studio. For engagements with Lock &amp;
        Mercer, start from the studio site instead.
      </p>

      <a
        href={`mailto:${site.author.email}`}
        className="mt-8 inline-block break-all text-[clamp(1.375rem,3.4vw,2.25rem)] font-medium tracking-[-0.02em] text-accent underline decoration-accent/30 decoration-[1.5px] underline-offset-8 transition-colors hover:decoration-accent"
      >
        {site.author.email}
      </a>

      <div className="mt-[clamp(56px,7vw,96px)] grid gap-12 border-t border-rule-dk pt-10 pb-[clamp(80px,10vw,136px)] lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 className="meta mb-4">Profiles</h2>
          <ul className="stack-col max-w-md">
            {profiles.map((profile) => (
              <li key={profile.href}>
                <span className="meta">{profile.label}</span>
                <a
                  href={profile.href}
                  {...(profile.me
                    ? { rel: 'me' }
                    : { target: '_blank', rel: 'noopener noreferrer me' })}
                  className="text-right text-[0.9375rem] font-medium text-ink decoration-1 underline-offset-4 hover:underline"
                >
                  {profile.href.replace('https://', '').replace(/\/$/, '')}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <h2 className="meta mb-6">Or write here</h2>

          {status === 'sent' ? (
            <div className="rounded-[8px] border border-rule bg-paper-2 p-8" role="status">
              <p className="display text-xl">Received.</p>
              <p className="prose-body mt-2 text-sm">
                Your message is in. Expect a reply at the address you gave.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
              {/* Honeypot: hidden from people, tempting to bots. */}
              <input
                type="text"
                name="company"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div>
                <label htmlFor="contact-name" className="meta">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  disabled={status === 'sending'}
                  className={FIELD}
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="meta">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={status === 'sending'}
                  className={FIELD}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="meta">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  disabled={status === 'sending'}
                  className={`${FIELD} resize-y`}
                  placeholder="What are you building?"
                />
              </div>

              {status === 'error' ? (
                <p className="meta text-alert" role="alert">
                  Something went wrong. Email {site.author.email} directly.
                </p>
              ) : null}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="co-btn primary"
              >
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
