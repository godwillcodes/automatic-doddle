'use client'

import { useEffect, useRef, useState } from 'react'

type Status = 'idle' | 'sending' | 'sent' | 'error'

/**
 * The secondary path on /contact. Submissions persist to Sanity via
 * /api/contact; email notification is additive.
 */
export default function ContactForm({ email }: { email: string }) {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [sentTo, setSentTo] = useState('')
  const errorRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (status === 'error') errorRef.current?.focus()
  }, [status, error])
  // The form is replaced on success; move focus to the panel so it is
  // announced and keyboard users are not dropped to the top of the page.
  const sentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (status === 'sent') sentRef.current?.focus()
  }, [status])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    const name = formData.name.trim()
    const mail = formData.email.trim()
    const message = formData.message.trim()
    if (!name || !mail || !message) {
      setError('All three fields need something in them.')
      setStatus('error')
      return
    }
    // The honeypot is uncontrolled; read it from the form so the API's bot
    // check receives it. Its name is one autofill does not recognise.
    const company = String(new FormData(event.currentTarget).get('hp_url') ?? '')

    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ form: 'contact', name, email: mail, message, company }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        setError(response.status === 400 && body?.error ? body.error : '')
        setStatus('error')
        return
      }
      setError('')
      setSentTo(mail)
      setStatus('sent')
      setFormData({ name: '', email: '', message: '' })
    } catch {
      setError('')
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="ct-sent" role="status" tabIndex={-1} ref={sentRef}>
        <p className="chan mono">
          <b>Message</b>
          <span>
            <i className="live-dot" aria-hidden="true" /> Received
          </span>
        </p>
        <p className="ct-sent__t">Your message is in.</p>
        <p className="muted">
          I&rsquo;ll reply to <strong>{sentTo}</strong>. If that has a typo, email me directly.
        </p>
        <button type="button" className="b b--g ct-again" onClick={() => setStatus('idle')}>
          Send another
        </button>
      </div>
    )
  }

  const busy = status === 'sending'

  return (
    <form
      onSubmit={handleSubmit}
      method="post"
      className="ct-form"
      aria-describedby="ct-req"
      aria-busy={busy}
    >
      <p className="ct-req mono" id="ct-req">
        All three fields are needed.
      </p>
      {/* Honeypot: hidden from people, tempting to bots. */}
      <input
        type="text"
        name="hp_url"
        tabIndex={-1}
        autoComplete="new-password"
        aria-hidden="true"
        className="hidden"
      />

      <div className="ct-field">
        <label htmlFor="contact-name" className="mono">
          <b aria-hidden="true">01</b> Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={200}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          readOnly={busy}
          placeholder="Your name"
        />
      </div>

      <div className="ct-field">
        <label htmlFor="contact-email" className="mono">
          <b aria-hidden="true">02</b> Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          pattern="[^\s@]+@[^\s@]+\.[^\s@]{2,}"
          title="An address like you@example.com"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          readOnly={busy}
          placeholder="you@example.com"
        />
      </div>

      <div className="ct-field">
        <label htmlFor="contact-message" className="mono">
          <b aria-hidden="true">03</b> Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          maxLength={5000}
          rows={6}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          readOnly={busy}
          placeholder="What are you building, and by when?"
        />
      </div>

      {status === 'error' ? (
        <p className="ct-error" role="alert" tabIndex={-1} ref={errorRef}>
          {error ? `${error} ` : 'That did not send. '}
          Or email <a href={`mailto:${email}`}>{email}</a> directly.
        </p>
      ) : null}

      <div className="ct-actions">
        {/* aria-disabled, not disabled: disabling the focused button would
            drop keyboard focus to the top of the page. */}
        <button type="submit" aria-disabled={busy} className="b b--p">
          {busy ? 'Sending…' : 'Send message'}
          <span className="arr" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </form>
  )
}
