import type { Metadata, Viewport } from 'next'
import { Anton, Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { SITE_URL } from '@/lib/content'
import SmoothScroll from '@/components/common/SmoothScroll'

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-condensed',
  display: 'swap',
})

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Auverta Studio | Bold brands, websites and buzz',
    template: '%s | Auverta Studio',
  },
  description:
    'A small studio with big ideas. We create brands, websites, AI content and marketing that people remember, and help them get found on Google.',
  openGraph: {
    title: 'Auverta Studio | Bold brands, websites and buzz',
    description:
    'A small studio with big ideas. We create brands, websites, AI content and marketing that people remember, and help them get found on Google.',
    siteName: 'Auverta Studio',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Auverta Studio | Bold brands, websites and buzz',
    description:
    'A small studio with big ideas. We create brands, websites, AI content and marketing that people remember, and help them get found on Google.',
  },
}

export const viewport: Viewport = {
  themeColor: '#eeebf6',
  colorScheme: 'light',
}

const ORGANIZATION_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Auverta Studio',
  url: SITE_URL,
  email: 'hello@auverta.studio',
  description:
    'Independent creative studio for brand, web, AI content, and growth.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${bricolage.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_LD) }}
        />
        <SmoothScroll />
        {children}
      </body>
    </html>
  )
}
