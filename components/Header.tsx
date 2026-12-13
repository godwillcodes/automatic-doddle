'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

/**
 * The header: wordmark, five numbered destinations, the time in Nairobi, and
 * two controls the design asks for — pause the animation, switch theme.
 *
 * Theme and motion live on <html> (data-theme, .paused) so CSS can react
 * before React does; an inline script in the layout applies the stored
 * choice before first paint. This component flips them and tells the canvas
 * engine through `gb:theme` / `gb:motion` events.
 *
 * Below 980px the nav becomes a panel under the bar. It closes on route
 * change (it remembers which route it opened on), on Escape, and when a link
 * inside it is clicked, which also covers same-page anchors.
 */

const NAV = [
  { n: '01', label: 'Work', href: '/#work' },
  { n: '02', label: 'Writing', href: '/blog' },
  { n: '03', label: 'M-Pesa', href: '/mpesa' },
  { n: '04', label: 'About', href: '/about' },
  { n: '05', label: 'Contact', href: '/contact' },
]

const SOCIAL = [
  { short: 'GH', label: 'GitHub', href: 'https://github.com/godwillcodes' },
  { short: 'IN', label: 'LinkedIn', href: 'https://www.linkedin.com/in/godwillcodes/' },
  { short: 'IG', label: 'Instagram', href: 'https://www.instagram.com/realgodwillbarasa/' },
  { short: 'YT', label: 'YouTube', href: 'https://www.youtube.com/@realgodwillbarasa' },
]

/** HH:MM in Nairobi. Placeholder on the server; filled after hydration. */
function useNairobiTime() {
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
    const id = setInterval(paint, 15_000)
    return () => clearInterval(id)
  }, [])
  return time
}

function isPaused() {
  return document.documentElement.classList.contains('paused')
}

/** Re-render when the header or the OS changes theme or motion. */
function subscribeHtml(onChange: () => void) {
  const scheme = window.matchMedia('(prefers-color-scheme: light)')
  const onScheme = () => {
    onChange()
    window.dispatchEvent(new Event('gb:theme'))
  }
  window.addEventListener('gb:theme', onChange)
  window.addEventListener('gb:motion', onChange)
  scheme.addEventListener('change', onScheme)
  return () => {
    window.removeEventListener('gb:theme', onChange)
    window.removeEventListener('gb:motion', onChange)
    scheme.removeEventListener('change', onScheme)
  }
}

function effectiveTheme(): 'light' | 'dark' {
  const set = document.documentElement.getAttribute('data-theme')
  if (set === 'light' || set === 'dark') return set
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function Header() {
  const pathname = usePathname()
  const time = useNairobiTime()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const menuButton = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLElement>(null)

  // Theme and motion live on <html>; read them as an external store. The
  // icons are picked by CSS from the same state, so they are right before
  // hydration; these values only drive labels.
  const paused = useSyncExternalStore(subscribeHtml, isPaused, () => false)
  const theme = useSyncExternalStore(subscribeHtml, effectiveTheme, () => 'dark' as const)

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenOn(null)
        menuButton.current?.focus()
      }
    }
    // Tabbing out of the panel (anywhere but its own button) closes it.
    const onFocus = (e: FocusEvent) => {
      const t = e.target as Node
      if (!menu.current?.contains(t) && !menuButton.current?.contains(t)) setOpenOn(null)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocus)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocus)
    }
  }, [open])

  const toggleMotion = () => {
    const root = document.documentElement
    const next = !paused
    root.classList.toggle('paused', next)
    try {
      // 'on' is an explicit choice: it overrides a reduced-motion setting.
      localStorage.setItem('gb-motion', next ? 'off' : 'on')
    } catch {}
    window.dispatchEvent(new Event('gb:motion'))
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem('gb-theme', next)
    } catch {}
    window.dispatchEvent(new Event('gb:theme'))
  }

  const isActive = (href: string) =>
    !href.startsWith('/#') && (pathname === href || pathname.startsWith(`${href}/`))

  return (
    <header className="hd no-print">
      <div className="wrap hd__in">
        <Link className="wm" href="/">
          <svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true">
            <path
              d="M1 9c3 0 3-7 6-7s3 14 6 14 3-10 6-10 3 6 6 6h4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle className="wm__dot" cx="28" cy="12" r="2.2" />
          </svg>
          <span>Godwill Barasa</span>
        </Link>

        <nav
          ref={menu}
          className={`nav${open ? ' open' : ''}`}
          id="menu"
          aria-label="Primary"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setOpenOn(null)
          }}
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
            >
              <i>{item.n}</i>
              {item.label}
            </Link>
          ))}
          <span className="nav__soc">
            {SOCIAL.map((s) => (
              <a key={s.href} href={s.href} rel="me noopener" target="_blank">
                {s.label}
              </a>
            ))}
          </span>
          <span className="nav__clock mono">
            Nairobi · EAT <time suppressHydrationWarning>{time ?? '--:--'}</time>
          </span>
        </nav>

        <div className="soc" role="group" aria-label="Elsewhere">
          {SOCIAL.map((s) => (
            <a key={s.href} href={s.href} aria-label={s.label} rel="me noopener" target="_blank">
              {s.short}
            </a>
          ))}
        </div>

        <p className="clock">
          <span className="clock__l">Nairobi · EAT</span>
          <time suppressHydrationWarning>{time ?? '--:--'}</time>
        </p>

        <div className="ctl">
          <button
            className="btn-i"
            type="button"
            aria-pressed={paused}
            aria-label="Pause animation"
            onClick={toggleMotion}
          >
            <svg className="ic-pause" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <svg className="ic-play" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3l8 5-8 5z" fill="currentColor" />
            </svg>
          </button>
          <button
            className="btn-i"
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
          >
            <svg className="ic-moon" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M13 10.2A5.5 5.5 0 0 1 5.8 3a5.5 5.5 0 1 0 7.2 7.2z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
            <svg className="ic-sun" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          </button>
          <button
            ref={menuButton}
            className="btn-i menu-b"
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            aria-label="Menu"
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            <svg className="ic-bars" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 5h12M2 11h12" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <svg className="ic-x" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
