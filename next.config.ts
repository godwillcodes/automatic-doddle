import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    /**
     * Sanity figures bypass the Vercel optimizer entirely — see the loader.
     * Sanity has already resized and format-negotiated them, and re-encoding
     * a finished image bills a transformation per variant per width for no
     * visual gain. Local files (/photographs) still use the optimizer via the
     * loader's explicit fallback.
     */
    loaderFile: './lib/sanity/imageLoader.ts',
    formats: ['image/avif', 'image/webp'],
    // Local photographs are 640px and Sanity figures bypass the optimizer, so
    // widths past 1200 only bought duplicate transformations of the same file.
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },

  compress: true,

  async redirects() {
    return [
      // One hostname. www is canonical because that is the URL the Lock &
      // Mercer entity asserts in its sameAs; the apex must not serve a second
      // copy of the same page. Explicit 301 rather than `permanent: true`,
      // which emits 308.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'godwillbarasa.com' }],
        destination: 'https://www.godwillbarasa.com/:path*',
        statusCode: 301,
      },
      // /about is a real page again as of Oct 2026 — the canonical dated
      // biography — so its redirect to the homepage is gone. /skills stays
      // retired; that content really did move onto the homepage.
      { source: '/skills', destination: '/', statusCode: 301 },
    ]
  },
  poweredByHeader: false,
  reactStrictMode: true,

  async headers() {
    return [
      {
        /**
         * The photographs are not content-hashed, so Next serves them with no
         * Cache-Control and every visit revalidates. A day of browser cache
         * with a week of stale-while-revalidate trims repeat-visit requests;
         * a replaced photograph still shows within a day. The optimizer's own
         * cache is governed by minimumCacheTTL, which is longer and wins.
         */
        source: '/photographs/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        // Security headers only. The previous config also sent
        // `Cache-Control: no-store` on `/:path*`, which matched the hashed
        // assets under /_next/static and made every visit re-download the
        // entire bundle. Caching is left to Next's own defaults, which are
        // correct per route type.
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ]
  },

  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
}

export default nextConfig
