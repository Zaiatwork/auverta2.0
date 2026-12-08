import type { Offer } from '@/content/offers'
import { PowerHero } from './PowerHero'
import { RevealSection } from '@/src/components/lp/RevealSection'
import { ParallaxImage } from '@/src/components/lp/ParallaxImage'
import { Placeholder } from '@/src/components/lp/Placeholder'
import { CaseCards } from '@/src/components/lp/CaseCards'
import FaqSection from '@/src/components/sections/FaqSection'
import { SkillTicker } from './SkillTicker'
import FlowTunnelSection from '@/src/components/sections/FlowTunnelSection'
import CtaSection from '@/src/components/sections/CtaSection'

const PAD = 'px-[clamp(20px,5vw,72px)]'
const LABEL = 'font-mono text-[11px] uppercase tracking-[0.18em] text-night/60'

// One Super Power page: home-style hero, skill ticker, what we do, case studies, client quote, then the home Flow and CTA.
export function PowerPage({ offer: o }: { offer: Offer }) {
  const skills = o.ticker ?? o.includes.map((i) => i.title)
  return (
    <>
      <PowerHero offer={o} />

      <section className="bg-paper">
        <SkillTicker skills={[...skills, ...skills, ...skills]} />
      </section>

      <RevealSection id="what-we-do" className={`bg-paper ${PAD} pt-[clamp(40px,5vw,72px)] text-night`}>
        <div className="mx-auto max-w-[1280px]">
          {o.includes.map((item, i) => (
            <article key={item.title} className={`grid gap-4 py-[clamp(40px,6vw,90px)] lg:grid-cols-[0.6fr_1.4fr_0.9fr] lg:gap-10 ${i > 0 ? 'border-t border-night/12' : ''}`}>
              <p className={LABEL}>{i === 0 ? 'What we do' : ''}</p>
              <div>
                <h2 data-body-reveal className="font-display text-[clamp(30px,3.2vw,50px)] font-extrabold leading-none tracking-[-0.04em]">
                  {item.title}
                </h2>
                <p data-body-reveal className="mt-5 max-w-[52ch] text-base leading-[1.65] text-night/80 md:text-lg">{item.body}</p>
              </div>
              {i === 0 && (
                <ParallaxImage src={o.image} alt={`${o.title} visual`} className="aspect-[16/10] w-full rounded-[18px] border border-night/10" />
              )}
            </article>
          ))}
        </div>
      </RevealSection>

      <CaseCards offer={o} showServiceLink={false} />

      <RevealSection className={`border-t border-night/12 bg-paper ${PAD} py-[clamp(64px,9vw,140px)] text-night`}>
        <div className="mx-auto grid max-w-[1280px] gap-8 lg:grid-cols-[0.6fr_2.3fr]">
          <p className={LABEL}>Happy client</p>
          <figure data-body-reveal className="flex flex-col items-center text-center">
            <div className="flex aspect-[4/5] w-[min(220px,50vw)] items-center justify-center rounded-[18px] border border-dashed border-night/35 bg-lilac/40">
              <Placeholder>Client photo</Placeholder>
            </div>
            <blockquote className="mt-10 max-w-[22ch] font-display text-[clamp(34px,4.6vw,72px)] font-extrabold uppercase leading-[0.95] tracking-[-0.045em] text-night/25">
              &ldquo;Client quote goes here.&rdquo;
            </blockquote>
            <figcaption className="mt-6">
              <Placeholder>Name · Role · Company</Placeholder>
            </figcaption>
          </figure>
        </div>
      </RevealSection>

      <FlowTunnelSection nextHref={o.faqTitle ? '#faq' : '#cta'} steps={o.flow} />
      {o.faqTitle && <FaqSection items={o.faq} title={o.faqTitle} />}
      <CtaSection />
    </>
  )
}
