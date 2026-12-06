import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { OFFERS, getCase, caseHref, lpHref, serviceHref } from '@/content/offers'
import { pageMeta } from '@/lib/seo'
import { PageShell } from '@/src/components/lp/PageShell'
import { LpHero } from '@/src/components/lp/LpHero'
import { Headline } from '@/src/components/lp/Headline'
import { ParallaxImage } from '@/src/components/lp/ParallaxImage'
import { Placeholder } from '@/src/components/lp/Placeholder'
import { RevealSection } from '@/src/components/lp/RevealSection'
import { ClosingPanel } from '@/src/components/lp/ClosingPanel'

type Props = { params: Promise<{ slug: string; caseSlug: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  OFFERS.flatMap((o) => o.cases.map((c) => ({ slug: o.slug, caseSlug: c.slug })))

const SECTION = 'border-t border-night/10 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, caseSlug } = await params
  const found = getCase(slug, caseSlug)
  if (!found) return {}
  return pageMeta({
    title: `${found.cs.title} · ${found.offer.title} case study`,
    description: `${found.offer.title} case study by Auverta Studio.`,
    path: caseHref(slug, caseSlug),
  })
}

// One template for every case study. All client facts stay marked placeholders until real ones are supplied.
export default async function CaseStudyPage({ params }: Props) {
  const { slug, caseSlug } = await params
  const found = getCase(slug, caseSlug)
  if (!found) notFound()
  const { offer, cs, next } = found

  return (
    <PageShell>
      <LpHero
        parts={[cs.title, 'case study', '']}
        intro="The full story of this project is being written up with the client."
        cta={{ label: 'Start a similar project', href: lpHref(offer.slug) }}
        secondary={{ label: `Back to ${offer.title}`, href: serviceHref(offer.slug) }}
      >
        <div data-body-reveal className="mt-8 flex flex-wrap gap-3">
          <Placeholder>Client name</Placeholder>
          <Placeholder>Year</Placeholder>
          <Placeholder>Industry</Placeholder>
        </div>
        <ParallaxImage
          src={cs.image}
          alt={`${cs.title} project visual`}
          className="mt-12 aspect-[4/5] max-w-[480px] rounded-[25px] border border-night/10 auverta-card-shadow"
        />
      </LpHero>

      <RevealSection className={SECTION}>
        <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Headline parts={['Where it', 'started', '.']} className="text-[clamp(36px,4.6vw,64px)]" />
          </div>
          <p data-body-reveal className="max-w-[54ch] text-base leading-[1.68] text-night/80 md:text-lg lg:pt-9">
            {cs.challenge}
          </p>
        </div>
      </RevealSection>

      <RevealSection className={SECTION}>
        <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Headline parts={['The', 'approach', '.']} className="text-[clamp(36px,4.6vw,64px)]" />
          </div>
          <ol className="border-t border-night/15">
            {cs.approach.map((step, i) => (
              <li key={step} data-body-reveal className="flex gap-5 border-b border-night/15 py-5">
                <span className="font-mono text-xs text-violet tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-base leading-[1.6] text-night/80 md:text-lg">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </RevealSection>

      <RevealSection className={SECTION}>
        <div className="mx-auto max-w-[1280px]">
          <Headline parts={['What', 'changed', '.']} className="text-[clamp(36px,4.6vw,64px)]" />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {['Result 1', 'Result 2', 'Result 3'].map((r) => (
              <li key={r} data-body-reveal className="flex min-h-[160px] flex-col justify-between rounded-[25px] border border-dashed border-night/35 bg-lilac/40 p-6">
                <span className="font-display text-4xl font-extrabold tracking-[-0.04em] text-night/30">&mdash;</span>
                <Placeholder>{r}</Placeholder>
              </li>
            ))}
          </ul>
        </div>
      </RevealSection>

      <RevealSection className={SECTION}>
        <div className="mx-auto max-w-[1280px]">
          <Link
            data-body-reveal
            href={caseHref(offer.slug, next.slug)}
            aria-label={`Next case study: ${next.title}`}
            className="group flex items-end justify-between gap-6 border-b border-night/15 pb-6 transition-colors hover:text-violet"
          >
            <span className="auverta-headline text-[clamp(32px,5vw,72px)]">{next.title}</span>
            <span aria-hidden="true" className="text-3xl transition-transform duration-300 group-hover:translate-x-2">
              &rarr;
            </span>
          </Link>
        </div>
      </RevealSection>

      <ClosingPanel
        subject={`Project like: ${cs.title}`}
        related={[
          { label: offer.title, href: serviceHref(offer.slug) },
          { label: `Start a project: ${offer.title}`, href: lpHref(offer.slug) },
        ]}
      />
    </PageShell>
  )
}
