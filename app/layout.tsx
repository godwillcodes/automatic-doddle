import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Schibsted_Grotesk } from 'next/font/google'

import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { primaryPhotograph } from '@/lib/person'
import { absoluteUrl, site, siteUrl } from '@/lib/site'

// Schibsted Grotesk, variable 400–900 — the one face the whole site is set
// in. A grotesk drawn for a newsroom, so it holds at 96px on the name and at
// 13px on a date without needing a second family to do either job.
const schibsted = Schibsted_Grotesk({
  variable: '--font-schibsted',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: true,
})

// Code only: article snippets, the Daraja result codes. Not preloaded — most
// pages never set a character in it.
const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  preload: false,
})

// The browser chrome on a phone matches the page ground instead of
// defaulting to white above an off-white page.
export const viewport: Viewport = {
  themeColor: '#f6f7f9',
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
    <html
      lang="en"
      className={`${schibsted.variable} ${jetbrains.variable}`}
    >
      <body className="bg-paper text-ink antialiased">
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main id="main-content" className="co-page">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
