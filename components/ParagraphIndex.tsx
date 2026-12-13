'use client'

import { useEffect, useState } from 'react'

/**
 * The biography's rail: one entry per paragraph, and the one being read is
 * lit. Server-rendered as plain anchor links, so it works as a contents list
 * without JavaScript; the highlight is an enhancement.
 */
export default function ParagraphIndex({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting)
        // The first paragraph in reading order that is in the reading band.
        const first = items.find((it) => seen.get(it.id))
        if (first) setActive(first.id)
      },
      // A band across the upper middle of the viewport.
      { rootMargin: '-30% 0px -55% 0px' }
    )
    for (const it of items) {
      const el = document.getElementById(it.id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [items])

  return (
    <ol className="ab-index" aria-label="Paragraphs">
      {items.map((it, i) => (
        <li key={it.id}>
          <a href={`#${it.id}`} aria-current={active === it.id ? 'location' : undefined}>
            <span className="mono" aria-hidden="true">
              ¶{String(i + 1).padStart(2, '0')}
            </span>
            {it.label}
          </a>
        </li>
      ))}
    </ol>
  )
}
