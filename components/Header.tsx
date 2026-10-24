'use client'

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { site } from '@/lib/site'
import { GitHubIcon, InstagramIcon, LinkedInIcon, YouTubeIcon } from '@/components/icons'

/**
 * One quiet bar: the name on the left, five destinations, and the time in
 * Nairobi. Translucent and sticky, so it is always there and never in the way.
 *
 * The clock shows hours and minutes only. It answers the one practical
 * question a client abroad has — is it working hours there? — without a
 * second hand drawing the eye every second of every visit. It renders as a
 * placeholder on the server and fills in after hydration, so the markup never
 * disagrees with itself.
 *
 * Below 900px the nav, clock and profile links move into a panel the Menu
 * button opens. Above it the panel is `display: contents`, so its children
 * lay out in the bar itself — one tree, two layouts, no duplicated links.
 */

const NAV = [
  // About leads: it is the canonical biography, and the page the verification
  // searches that make up most of this site's traffic are looking for.
  { label: 'About', href: '/about' },
  { label: 'Work', href: '/#operating' },
  { label: 'Writing', href: '/blog' },
  // A real URL, not a hash: the pillar is a page that should be crawled and
  // rank, and it is the one thing on this site a client searching for M-Pesa
  // help is actually looking for.
  { label: 'M-Pesa', href: '/mpesa' },
  { label: 'Contact', href: '/contact' },
]

// Phone only — on wider screens the footer carries every profile link.
const SOCIAL = [
  { label: 'GitHub', href: 'https://github.com/godwillcodes', icon: GitHubIcon },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/godwillcodes/', icon: LinkedInIcon },
  { label: 'Instagram', href: 'https://www.instagram.com/realgodwillbarasa/', icon: InstagramIcon },
  { label: 'YouTube', href: 'https://www.youtube.com/@realgodwillbarasa', icon: YouTubeIcon },
]

function NairobiClock() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Nairobi',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    const paint = () => setTime(fmt.format(new Date()))
    paint()
    // Minute precision, so a 15-second tick is more than enough to stay true.
    const id = setInterval(paint, 15_000)
    return () => clearInterval(id)
  }, [])

  return (
    <p className="co-clock">
      Nairobi{' '}
      <b suppressHydrationWarning>{time ?? '--:--'}</b>
    </p>
  )
}

export default function Header() {
  const pathname = usePathname()
  // The panel remembers the route it was opened on, so any navigation closes
  // it by itself — no effect has to watch the pathname and reset state.
  // Same-page anchors (/#operating) keep the pathname, so each link also
  // closes the panel on click.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null)
  const menuId = useId()

  const isActive = (href: string) => {
    if (href.startsWith('/#')) return false
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="co-header no-print">
      <div className="co-header-in co-wrap">
        <Link className="co-brand" href="/">
          {site.name}
        </Link>

        <button
          type="button"
          className="co-menu-btn"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
        >
          <span className="co-menu-btn-bars" aria-hidden="true">
            <i />
            <i />
          </span>
          {open ? 'Close' : 'Menu'}
        </button>

        <div id={menuId} className={`co-menu${open ? ' is-open' : ''}`}>
          <nav className="co-nav" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <NairobiClock />
          <div className="co-menu-social" role="group" aria-label="Profiles">
            {SOCIAL.map((s) => (
              <a key={s.label} href={s.href} aria-label={s.label} rel="me noopener" target="_blank">
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
