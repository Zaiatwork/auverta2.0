import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { OFFERS, getOffer, serviceHref, caseHref } from '@/content/offers'
import { pageMeta } from '@/lib/seo'
import { PageShell } from '@/src/components/lp/PageShell'
import { LpHero } from '@/src/components/lp/LpHero'
import { Included } from '@/src/components/lp/Included'
import { ProcessChain } from '@/src/components/lp/ProcessChain'
import { CaseCards } from '@/src/components/lp/CaseCards'
import { PricingBand } from '@/src/components/lp/PricingBand'
import FaqSection from '@/src/components/sections/FaqSection'
import { ClosingPanel } from '@/src/components/lp/ClosingPanel'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => OFFERS.map((o) => ({ slug: o.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = getOffer((await params).slug)
  if (!o) return {}
  return pageMeta({ title: `${o.title} studio`, description: o.intro, path: `/lp/${o.slug}` })
}

// Landing page: layout from the Juice generation for web design, reused with each service's own copy.
export default async function LandingPage({ params }: Props) {
  const o = getOffer((await params).slug)
  if (!o) notFound()
  return (
    <PageShell>
      <LpHero
        parts={o.headline}
        intro={o.intro}
        cta={{ label: "Let's make something", href: '#contact' }}
        secondary={{ label: `About ${o.title}`, href: serviceHref(o.slug) }}
      />
      <Included items={o.includes} subtitle={o.short} />
      <ProcessChain />
      <CaseCards offer={o} />
      <PricingBand image={o.image} alt={o.title} />
      <FaqSection items={o.faq} title={o.faqTitle} />
      <ClosingPanel
        subject={`Project: ${o.title}`}
        related={[
          { label: o.title, href: serviceHref(o.slug) },
          ...o.cases.map((c) => ({ label: c.title, href: caseHref(o.slug, c.slug) })),
        ]}
      />
    </PageShell>
  )
}
