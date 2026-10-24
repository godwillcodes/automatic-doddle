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
  }

  return (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-3 rounded-full border border-rule bg-paper-2 py-1.5 pl-5 pr-1.5">
      <p className="meta">
        Listen{' '}
        <span className="text-faint">
          · {state === 'playing' ? 'playing' : state === 'paused' ? 'paused' : 'read aloud by your browser'}
        </span>
      </p>
      <div className="flex gap-1.5">
        {state === 'idle' ? (
          <button type="button" onClick={play} className="min-h-9 rounded-full border border-rule-dk bg-paper-2 px-4 text-sm font-medium text-ink transition-colors hover:border-ink">
            Play
          </button>
        ) : (
          <>
            {state === 'playing' ? (
              <button type="button" onClick={pause} className="min-h-9 rounded-full border border-rule-dk bg-paper-2 px-4 text-sm font-medium text-ink transition-colors hover:border-ink">
                Pause
              </button>
            ) : (
              <button type="button" onClick={resume} className="min-h-9 rounded-full border border-rule-dk bg-paper-2 px-4 text-sm font-medium text-ink transition-colors hover:border-ink">
                Resume
              </button>
            )}
            <button type="button" onClick={stop} className="min-h-9 rounded-full px-3 text-sm font-medium text-stone transition-colors hover:text-ink">
              Stop
            </button>
          </>
        )}
      </div>
    </div>
  )
}
