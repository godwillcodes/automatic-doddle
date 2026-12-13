import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * The head shared by the three M-Pesa pages: a kicker, a display title that
 * resolves in like the homepage name, the lede, and an illustration panel
 * on the right. The illustration is decorative and says so.
 */
export default function MpesaHero({
  kicker,
  title,
  lede,
  sub,
  art,
  artNote,
  back = true,
}: {
  kicker: string
  title: string
  lede: ReactNode
  sub?: ReactNode
  art: 'pulse' | 'reroute' | 'ring' | 'broadcast' | 'sparse'
  artNote: string
  /** Link back to the pillar in the kicker (off on the pillar itself). */
  back?: boolean
}) {
  return (
    <section className="mp-hero" data-section="hero" aria-labelledby="mp-h">
      <div className="wrap mp-hero__grid">
        <div className="mp-hero__copy">
          <p className="eyebrow mono rise">
            <span className="tick" aria-hidden="true" />
            {back ? (
              <>
                <Link href="/mpesa">M-Pesa in production</Link>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <b>{kicker}</b>
          </p>
          <h1 className="mp-h1" id="mp-h">
            <span>{title}</span>
          </h1>
          <div className="mp-hero__lede">{lede}</div>
          {sub ? <div className="mp-hero__sub">{sub}</div> : null}
        </div>
        <figure className="mp-hero__art rise d1" aria-hidden="true">
          <canvas className="artc" data-art={art} />
          <figcaption className="mono">
            <span>Illustration</span>
            <span>{artNote}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
