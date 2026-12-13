'use client'

import { useEffect, useState } from 'react'

interface Heading {
  id: string
  text: string
  level: number
}

/**
 * Headings are supplied by the server from the same Portable Text the body is
 * rendered from, so the list can't drift from the anchors on the page.
 *
 * `rail` is the sticky index beside the prose on wide screens: numbered h2s,
 * with an h2's own h3s shown only while it is the current section, so the
 * rail stays short enough not to scroll. `compact` is the collapsed list
 * above the prose on narrow screens (h2s only). CSS shows one or the other.
 */
export default function TableOfContents({
  headings,
  variant = 'rail',
}: {
  headings: Heading[]
  variant?: 'rail' | 'compact'
}) {
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    if (variant !== 'rail' || headings.length === 0) return
    const wide = window.matchMedia('(min-width: 1101px)')
    let frame = 0
    // The current section is the last heading above the band under the
    // header; above the first heading there is none, so nothing goes stale.
    const update = () => {
      frame = 0
      if (!wide.matches) return setActiveId('')
      let current = ''
      for (const { id } of headings) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < 140) current = id
      }
      setActiveId(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    wide.addEventListener('change', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      wide.removeEventListener('change', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [headings, variant])

  if (headings.length < 3) return null

  // Only h2s are numbered, matching the § counter on the prose headings;
  // each h3 belongs to the h2 before it.
  const rows = headings.map((h, i) => ({
    ...h,
    top: h.level === 2,
    n: headings.slice(0, i + 1).filter((x) => x.level === 2).length,
  }))
  const activeGroup = rows.find((r) => r.id === activeId)?.n ?? 0

  if (variant === 'compact') {
    const tops = rows.filter((r) => r.top)
    return (
      <details className="ar-toc-m">
        <summary className="mono">
          On this page <span>· {tops.length} sections</span>
        </summary>
        <ol>
          {tops.map((r) => (
            <li key={r.id}>
              <a href={`#${r.id}`}>
                <span className="mono" aria-hidden="true">
                  {String(r.n).padStart(2, '0')}
                </span>
                <span>{r.text}</span>
              </a>
            </li>
          ))}
        </ol>
      </details>
    )
  }

  return (
    <nav aria-label="On this page" className="ar-toc">
      <p className="ar-toc__k mono">On this page</p>
      <ol>
        {rows
          .filter((r) => r.top || r.n === activeGroup)
          .map((r) => (
            <li key={r.id} className={r.top ? undefined : 'sub'}>
              <a href={`#${r.id}`} aria-current={activeId === r.id ? 'location' : undefined}>
                <span className="mono" aria-hidden="true">
                  {r.top ? String(r.n).padStart(2, '0') : '·'}
                </span>
                <span>{r.text}</span>
              </a>
            </li>
          ))}
      </ol>
    </nav>
  )
}
