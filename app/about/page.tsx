import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import { VALUES } from '@/lib/content'
import { ABOUT } from '@/content/about'
import { PageShell } from '@/src/components/lp/PageShell'
import { LpHero } from '@/src/components/lp/LpHero'
import { Headline } from '@/src/components/lp/Headline'
import { Placeholder } from '@/src/components/lp/Placeholder'
import { RevealSection } from '@/src/components/lp/RevealSection'
import CtaSection from '@/src/components/sections/CtaSection'

export const metadata: Metadata = pageMeta({
  title: 'About',
  description: 'The independent creative and engineering studio behind Auverta.',
  path: '/about',
})

const SECTION = 'border-t border-night/10 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night'

export default function AboutPage() {
  return (
    <PageShell>
      <LpHero
        parts={ABOUT.headline}
        intro={ABOUT.intro}
        cta={{ label: "Let's make something", href: '#cta' }}
        secondary={{ label: 'See our Super Powers', href: '/#super-powers' }}
      />

      <RevealSection className={SECTION}>
        <div className="mx-auto max-w-[1280px]">
          <Headline parts={ABOUT.valuesHeadline} className="text-[clamp(36px,4.6vw,64px)]" />
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {VALUES.map((v, i) => (
              <li key={v.title} data-body-reveal className="flex min-h-[210px] flex-col rounded-[25px] border border-night/15 bg-lilac/50 p-7 md:p-9">
                <span className="font-mono text-[11px] tabular-nums text-violet">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 font-display text-[clamp(24px,2.4vw,30px)] font-extrabold leading-[1.05] tracking-[-0.04em]">{v.title}</h3>
                <p className="mt-4 max-w-[46ch] text-base leading-[1.6] text-night/80">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </RevealSection>

      <RevealSection className={SECTION}>
        <div className="mx-auto max-w-[1280px]">
          <Headline parts={ABOUT.teamHeadline} className="text-[clamp(36px,4.6vw,64px)]" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: ABOUT.teamSlots }, (_, i) => (
              <li key={i} data-body-reveal className="flex flex-col">
                <div className="flex aspect-[4/5] items-center justify-center rounded-[20px] border border-dashed border-night/35 bg-lilac/40">
                  <Placeholder>Photo</Placeholder>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-night/10 pt-2.5">
                  <Placeholder>Name</Placeholder>
                  <Placeholder>Role</Placeholder>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </RevealSection>

      <CtaSection />
    </PageShell>
  )
}
