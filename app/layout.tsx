import type { Metadata, Viewport } from 'next'
import { Antonio, Boldonse, Inter } from 'next/font/google'
import './globals.css'
import { SITE_URL } from '@/lib/content'
import VideoPreloader from '@/components/common/VideoPreloader'
import SmoothScroll from '@/components/common/SmoothScroll'
import { PRELOADER_FLAG_SCRIPT } from '@/lib/preloader'

// Fonts from the Figma frame. Both are open-source (OFL), so nothing licensed is committed.
const display = Boldonse({ subsets: ['latin'], weight: '400', variable: '--font-boldonse', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const headline = Antonio({ subsets: ['latin'], weight: '700', variable: '--font-antonio', display: 'swap' }) // OFL

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Auverta Studio', template: '%s | Auverta Studio' },
  description: 'Auverta builds brands and growth.',
  openGraph: { siteName: 'Auverta Studio', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${headline.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: PRELOADER_FLAG_SCRIPT }} /></head>
      <body className="antialiased">
        <VideoPreloader />
        <SmoothScroll />
        {children}
      </body>
    </html>
  )
}
