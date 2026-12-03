import FadeIn from '@/components/ui/FadeIn'
import OpenContact from '@/components/contact/OpenContact'
import SiteHeader from './SiteHeader'
import LetterDrop from './LetterDrop'
import { HERO } from '@/content/hero'

export default function Hero() {
  return (
    <section className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-white pt-[clamp(6rem,15vh,9rem)]">
      <SiteHeader />

      <LetterDrop lines={HERO.title} />

      <FadeIn delay={1800} className="mx-auto mt-s3 flex max-w-caption-w flex-col items-center gap-s3 px-layout pb-s8 text-center">
        <p className="text-caption font-semibold text-night">
          <span className="mr-2 rounded bg-lime px-1.5 py-0.5 align-middle text-eyebrow font-semibold text-night">DRAFT</span>
          {HERO.sub}
        </p>
        <OpenContact
          href={HERO.primary.href}
          className="inline-flex h-btn-h items-center gap-btn-gap whitespace-nowrap rounded-pill bg-violet px-btn-x text-nav font-medium text-white transition-colors duration-(--duration-base) hover:bg-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        >
          {HERO.primary.label}
        </OpenContact>
      </FadeIn>
    </section>
  )
}
