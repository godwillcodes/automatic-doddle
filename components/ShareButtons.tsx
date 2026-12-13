'use client'

import { useEffect, useRef, useState } from 'react'

import { useClientFeature } from '@/lib/use-client-feature'

interface ShareButtonsProps {
  title: string
  url: string
  description?: string
  compact?: boolean
}

export default function ShareButtons({ title, url, description, compact }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])
  // navigator doesn't exist on the server, so reading it during render would
  // guarantee a hydration mismatch React will not patch up.
  const canNativeShare = useClientFeature(() => 'share' in navigator)

  const encodedTitle = encodeURIComponent(title)
  const encodedUrl = encodeURIComponent(url)

  const links = [
    {
      label: 'X',
      href: `https://x.com/intent/post?text=${encodedTitle}&url=${encodedUrl}`,
    },
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      label: 'Email',
      href: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(description ?? '')}%0A%0A${encodedUrl}`,
    },
  ]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable outside secure contexts; the URL bar still works.
    }
  }

  return (
    <div className={compact ? 'ar-share compact' : 'ar-share'}>
      <p className="ar-toc__k mono">{compact ? 'Share' : 'Share this article'}</p>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            {link.href.startsWith('mailto:') ? (
              <a href={link.href} className="ar-chip">
                {link.label}
              </a>
            ) : (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="ar-chip">
                {link.label}
                <span className="vh"> (opens in a new tab)</span>
              </a>
            )}
          </li>
        ))}
        <li>
          <button type="button" onClick={handleCopy} className="ar-chip">
            {copied ? 'Copied ✓' : 'Copy link'}
          </button>
        </li>
        {canNativeShare ? (
          <li className="ar-share__native">
            <button
              type="button"
              onClick={() => {
                navigator.share({ title, text: description, url }).catch(() => {
                  // The user dismissed the share sheet. Not an error.
                })
              }}
              className="ar-chip"
            >
              Share…
            </button>
          </li>
        ) : null}
      </ul>
      <span className="vh" role="status">
        {copied ? 'Link copied' : ''}
      </span>
    </div>
  )
}
