'use client'

import { useEffect, useState } from 'react'

/** Nairobi time for the footer bar; a placeholder until hydration. */
export default function FooterClock() {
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
  return (
    <span>
      Nairobi · EAT <time suppressHydrationWarning>{time ?? '--:--'}</time>
    </span>
  )
}
