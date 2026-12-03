import type { Metadata } from 'next'
import Link from 'next/link'
import { Antonio } from 'next/font/google'
import { HERO } from '@/content/hero'
import { SUPER_POWERS } from '@/content/superPowers'
import { CONTACT } from '@/content/contact'
import './ds.css'

// LAB: the home page's own copy in DESIGNSYSTEM.md's structure (type scale, whitespace, flat) with Auverta colours. Not linked; delete once decided.
// Fonts: Antonio 700 stands in for the paid Beni display face; Inter (already loaded) for Clash Grotesk.
const antonio = Antonio({ subsets: ['latin'], weight: '700', variable: '--font-antonio', display: 'swap' })

export const metadata: Metadata = { title: 'Lab: design system', robots: { index: false, follow: false } }

export default function DesignSystemLab() {
  return (
    <main className={`ds ${antonio.variable}`}>
      <p className="fixed inset-x-0 bottom-0 z-30 bg-[#000] px-4 py-2 text-center text-xs text-white">
        LAB PREVIEW: DESIGNSYSTEM.md structure + Auverta colours. The live site is unchanged. <Link href="/" className="underline">See the current home</Link>
      </p>

      <button type="button" aria-label="Menu" className="ds-circle left-5">
        <span aria-hidden className="grid gap-[4px]">{[0, 1, 2].map((i) => <span key={i} className="block h-[2px] w-4 bg-current" />)}</span>
      </button>
      <Link href="/" aria-label="Auverta home" className="ds-circle ds-display right-5 text-[1.4rem]">A</Link>

      {/* hero: label above, giant magenta type anchored bottom-left */}
      <section className="ds-section">
        <p className="ds-label">Auverta Studio</p>
        <h1 className="ds-display ds-hero">{HERO.title.map((l) => <span key={l} className="block">{l}</span>)}</h1>
        <div className="mt-8 flex flex-wrap items-end gap-8">
          <p className="ds-body">{HERO.sub}</p>
          <Link href={HERO.primary.href} className="ds-btn">{HERO.primary.label}</Link>
        </div>
      </section>

      {/* faded echo + the four services as one statement each */}
      <section className="ds-section justify-start">
        <h2 className="ds-display ds-heading ds-echo">Super Powers</h2>
        <p className="ds-label mt-6">( four ) of them</p>
        <ol className="mt-10 grid gap-16">
          {SUPER_POWERS.map((s, i) => (
            <li key={s.href} className="grid gap-4">
              <span className="ds-tag w-fit">{String(i + 1).padStart(2, '0')}</span>
              <h3 className={`ds-display ds-heading-sm ${i % 2 ? 'ds-mid' : 'ds-pink'}`}>{s.title[0]} {s.title[1]}</h3>
              <p className="ds-body">{s.text}</p>
              <Link href={s.href} className="ds-link w-fit">Explore the service</Link>
            </li>
          ))}
        </ol>
      </section>

      {/* contact: loud statement, quiet echo */}
      <section className="ds-section pb-32">
        <h2 className="ds-display ds-heading ds-pink">{CONTACT.cta.join(' ')}</h2>
        <p className="ds-display ds-heading-sm ds-echo" aria-hidden>{CONTACT.cta.join(' ')}</p>
        <p className="ds-body mt-6">{CONTACT.pitch}</p>
        <Link href="/contact/" className="ds-btn w-fit">{CONTACT.button}</Link>
      </section>
    </main>
  )
}
