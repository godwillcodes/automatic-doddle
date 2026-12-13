'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

import { armReveals, startLiveSignal } from '@/lib/live-signal'

/**
 * The fixed canvas behind every page, and the two things that drive it.
 *
 * Reveals are armed first and on their own, so a canvas failure can never
 * leave content hidden. Both rescan the page after each client navigation;
 * one frame's delay lets the new route's markup commit first.
 */
export default function LiveSignal() {
  const pathname = usePathname()

  useEffect(() => {
    const stops: (() => void)[] = []
    const id = requestAnimationFrame(() => {
      for (const start of [armReveals, startLiveSignal]) {
        try {
          stops.push(start())
        } catch {
          // Decorative only: a failure here must not break the page.
        }
      }
    })
    return () => {
      cancelAnimationFrame(id)
      stops.forEach((stop) => stop())
    }
  }, [pathname])

  return <canvas id="field" aria-hidden="true" />
}
