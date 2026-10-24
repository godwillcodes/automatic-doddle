import type { ReactNode } from 'react'

/**
 * Formerly faded blocks in as they scrolled into view. That motion is gone:
 * text that waits for the reader to arrive before it appears reads as a
 * template, and it hid content from anyone scrolling quickly. The wrapper
 * stays so existing call sites keep their element and class, and now renders
 * exactly what it is given. `delay` is accepted and ignored for the same
 * reason.
 */
export default function Reveal({
  children,
  as: Tag = 'div',
  className,
}: {
  children: ReactNode
  delay?: number
  as?: 'div' | 'section' | 'article' | 'li' | 'span' | 'figure'
  className?: string
}) {
  return <Tag className={className || undefined}>{children}</Tag>
}
