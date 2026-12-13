'use client'

import { useEffect, useRef, useState } from 'react'

/** Copies the address for people whose mail links open the wrong app. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const [note, setNote] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setNote('Email address copied')
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        setCopied(false)
        setNote('')
      }, 2400)
    } catch {
      // Clipboard refused (insecure context or permissions): select the
      // address instead so one keystroke copies it.
      const link = document.querySelector('.ct-big')
      const selection = window.getSelection()
      if (link && selection) {
        const range = document.createRange()
        range.selectNodeContents(link)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setNote('Address selected. Press Ctrl+C or Command+C to copy.')
    }
  }

  return (
    <>
      <button type="button" className="b b--g ct-copy" onClick={copy}>
        <span className="ct-copy__l">
          <span aria-hidden={copied}>Copy address</span>
          <span aria-hidden={!copied}>Copied</span>
        </span>
        <span className="arr" aria-hidden="true">
          {copied ? '✓' : '⧉'}
        </span>
      </button>
      <span className="ct-copy__note mono" role="status">
        {note}
      </span>
    </>
  )
}
