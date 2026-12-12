import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import { Ending } from '@/components/ending';
import { Nav } from '@/components/nav';
import { PageFade } from '@/components/page-fade';
import { Reveals } from '@/components/reveals';
import { PROFILE } from '@/content/profile';
import { HOME, SITE, SITE_IMAGE } from '@/lib/seo';
import './globals.css';
// In the shared sheet, not the landing's own: a link to / prefetches the landing, and its own sheet came as a preload no page used (a console warning).
import '@/components/hero/hero-stage.css';

const geist = Geist({ subsets: ['latin', 'latin-ext'], variable: '--font-geist', display: 'swap' });
// Mono only sets small data (frame numbers, markers), so it is not worth a preload ahead of the LCP.
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap', preload: false });

/** The site's Cloudflare Web Analytics token. Public by nature (it is in the page), and unset in development, so local visits are not counted. */
const BEACON = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

/**
 * The site has one palette. Declaring it dark tells the browser to draw its own parts dark too (form
 * controls, scrollbars, the menu of a select, the toolbar on phones) whatever the visitor's system is set to.
 */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#0a0a0b' };

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: HOME.title,
    template: `%s · ${PROFILE.name}`,
  },
  description: HOME.description,
  // The name without diacritics, as recruiters type it, so a search for "Kresic" finds the site.
  authors: [{ name: PROFILE.nameAscii, url: `${SITE}/about/` }],
  openGraph: {
    type: 'website',
    siteName: PROFILE.name,
    title: HOME.title,
    description: HOME.description,
    images: [SITE_IMAGE],
  },
  twitter: { card: 'summary_large_image' },
  // Already dark: asks the Dark Reader extension not to recolour it.
  other: { 'darkreader-lock': '' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-bg-base"
        >
          Skip to content
        </a>
        <Nav />
        <main id="main" className="flex-1">
          <PageFade>{children}</PageFade>
        </main>
        <Ending />
        <Reveals />
        {/* Cloudflare Web Analytics: page views and referrers, no cookies, so no consent banner. Off unless the build is given a token. */}
        {BEACON && (
          <Script
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: BEACON })}
            strategy="lazyOnload"
          />
        )}
      </body>
    </html>
  );
}
