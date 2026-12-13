import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google'

import './globals.css'
import './signal.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import LiveSignal from '@/components/LiveSignal'
import { primaryPhotograph } from '@/lib/person'
import { absoluteUrl, site, siteUrl } from '@/lib/site'

// Space Grotesk carries everything from the 168px name to body copy; the
// ss01/ss02 alternates are switched on in signal.css.
const space = Space_Grotesk({
  variable: '--font-space',
  subsets: ['latin'],
  display: 'swap',
  preload: true,
})

// Labels, dates, the clock and code. Preloaded: the header uses it above the
// fold on every page.
const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  preload: true,
})

/*
 * Runs before first paint: marks JS as available (CSS gates the reveal and
 * menu behaviour on .js), and applies a stored theme or paused-motion choice
 * so a returning visitor never sees the default flash first. Reduced-motion
 * visitors start paused unless they have pressed play before (gb-motion=on).
 */
const PREPAINT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('gb-theme');if(t==='light'||t==='dark')d.setAttribute('data-theme',t);var m=localStorage.getItem('gb-motion');if(m==='off'||(m!=='on'&&matchMedia('(prefers-reduced-motion: reduce)').matches))d.classList.add('paused');}catch(e){}})();`

// The browser chrome on a phone matches the page ground instead of
// defaulting to white above an off-white page.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B0F0D' },
    { media: '(prefers-color-scheme: light)', color: '#ECEDE4' },
  ],
  colorScheme: 'dark light',
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.title,
    // One separator everywhere: the middle dot. Every metaTitle is kept at
    // 43 characters or fewer so the full "%s · Godwill Barasa" stays within
    // the ~60 characters Google displays before truncating.
    template: '%s · Godwill Barasa',
  },
  description: site.description,
  applicationName: 'Godwill Barasa',
  authors: [{ name: site.author.name, url: siteUrl }],
  creator: site.author.name,
  publisher: site.author.name,
  formatDetection: { email: false, address: false, telephone: false },
  // Deliberately not set here. `alternates` is inherited by every child route,
  // so a canonical on the layout would point /blog, /skills and /contact at the
  // homepage and get them dropped as duplicates. Each page declares its own.
  openGraph: {
    type: 'website',
    locale: site.locale,
    url: siteUrl,
    siteName: site.name,
    title: site.title,
    description: site.description,
    /* The generated card first, then the photograph. A crawler looking for a
       likeness gets one; a social preview gets the designed card. */
    images: [
      { url: absoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: site.title },
      {
        url: absoluteUrl(primaryPhotograph.src),
        width: 640,
        height: 640,
        alt: primaryPhotograph.alt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.webmanifest',
  verification: {
    google: '4WawvNgxOtreoVcJ8yQBtgXVYwKdi47Dvyo9JbLqRu4',
  },
  category: 'technology',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${space.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT }} />
      </head>
      <body>
        {/* React hoists this into <head>. It lives here rather than in
            `alternates` because child routes replace that object wholesale
            when they set their canonical, and the feed must be discoverable
            from every page. */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Godwill Barasa — Writing"
          href="/feed.xml"
        />
        <a className="skip" href="#main-content">
          Skip to content
        </a>
        <LiveSignal />
        <div className="page">
          <Header />
          <main id="main-content" className="co-page">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
