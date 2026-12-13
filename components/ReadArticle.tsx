'use client'

import { useEffect, useRef, useState } from 'react'

import { useClientFeature } from '@/lib/use-client-feature'

interface ReadArticleProps {
  title: string
  /**
   * Plain prose, already stripped of markup by the server — the speech engine
   * reads sentences, never markdown syntax or code blocks.
   */
  text: string
}

/** Compact text-to-speech row using the browser's built-in engine. */
export default function ReadArticle({ title, text }: ReadArticleProps) {
  const isSupported = useClientFeature(() => 'speechSynthesis' in window)
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle')
  const [stopped, setStopped] = useState(false)
  const playRef = useRef<HTMLButtonElement>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  if (!isSupported) return null

  const play = () => {
    const utterance = new SpeechSynthesisUtterance(`${title}. ${text}`)
    const voices = window.speechSynthesis.getVoices()
    const english =
      voices.find((v) => v.lang.startsWith('en-') && v.name.includes('Google')) ??
      voices.find((v) => v.lang.startsWith('en-'))
    if (english) utterance.voice = english
    utterance.onend = () => setState('idle')
    utterance.onerror = () => setState('idle')
    utteranceRef.current = utterance
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setState('playing')
    setStopped(false)
  }

  const pause = () => {
    window.speechSynthesis.pause()
    setState('paused')
  }

  const resume = () => {
    window.speechSynthesis.resume()
    setState('playing')
  }

  const stop = () => {
    window.speechSynthesis.cancel()
    setState('idle')
    setStopped(true)
    // Stop unmounts itself; hand focus back to Play rather than the page.
    requestAnimationFrame(() => playRef.current?.focus())
  }

  const label =
    state === 'playing'
      ? 'Playing'
      : state === 'paused'
        ? 'Paused'
        : stopped
          ? 'Stopped'
          : 'Read by your browser'

  return (
    <div className="ar-listen">
      <p className="ar-toc__k mono">
        Listen <span aria-hidden="true">·</span> <span aria-live="polite">{label}</span>
      </p>
      <div className="ar-listen__b">
        {state === 'idle' ? (
          <button type="button" onClick={play} className="ar-chip" ref={playRef}>
            <span aria-hidden="true">▶</span> Play
          </button>
        ) : (
          <>
            {state === 'playing' ? (
              <button type="button" onClick={pause} className="ar-chip">
                <span aria-hidden="true">❚❚</span> Pause
              </button>
            ) : (
              <button type="button" onClick={resume} className="ar-chip">
                <span aria-hidden="true">▶</span> Resume
              </button>
            )}
            <button type="button" onClick={stop} className="ar-chip ghost">
              Stop
            </button>
          </>
        )}
      </div>
    </div>
  )
}
