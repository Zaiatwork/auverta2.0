import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SERVICES } from '@/content/services'
import { getOffer } from '@/content/offers'
import { pageMeta } from '@/lib/seo'
import ServicePlaceholder from '@/components/ui/ServicePlaceholder'
import { PageShell } from '@/src/components/lp/PageShell'
import { PowerPage } from '@/src/components/superpowers/PowerPage'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }))

const find = (slug: string) => SERVICES.find((s) => s.slug === slug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).slug)
  if (!s) return {}
  const o = getOffer(s.slug)
  return pageMeta({
    title: o?.metaTitle ?? s.title,
    description: o?.metaDescription ?? o?.intro ?? `${s.title} from Auverta Studio.`,
    path: `/services/${s.slug}`,
  })
}

export default async function ServicePage({ params }: Props) {
  const s = find((await params).slug)
  if (!s) notFound()
  const o = getOffer(s.slug)
  // Services without written content yet keep the flagged stub
  if (!o) return <ServicePlaceholder title={s.title} />
  return (
    // `vibe` scope (globals.css): same outlined tags and press-down pink buttons as the home page
    <div className="vibe">
      <PageShell>
        <PowerPage offer={o} />
      </PageShell>
    </div>
  )
}
