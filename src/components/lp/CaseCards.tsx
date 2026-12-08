import Link from 'next/link'
import type { Offer } from '@/content/offers'
import { caseHref, serviceHref } from '@/content/offers'
import { Headline } from './Headline'
import { Placeholder } from './Placeholder'
import { RevealSection } from './RevealSection'
import { Starburst } from './Starburst'

// Proof section: three case-study cards (Juice LP "Our work" layout), each a link to the full case study.
export function CaseCards({ offer, showServiceLink = true }: { offer: Offer; showServiceLink?: boolean }) {
  return (
    <RevealSection id="work" className="border-t border-night/10 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night">
      <div className="mx-auto max-w-[1068px]">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <Headline parts={['Proof in', 'progress', '.']} className="text-[clamp(36px,4.6vw,60px)]" />
          </div>
          {showServiceLink && (
            <Link
              data-body-reveal
              href={serviceHref(offer.slug)}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-night/12 bg-lilac/60 px-6 text-sm font-semibold transition-colors hover:border-violet hover:text-violet"
            >
              <span>About {offer.title}</span>
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
                &rarr;
              </span>
            </Link>
          )}
        </div>

        <ul className="grid gap-5 md:grid-cols-3">
          {offer.cases.map((c, i) => {
            const accent = i === 2
            return (
              <li key={c.slug} data-body-reveal>
                <Link
                  href={caseHref(offer.slug, c.slug)}
                  className={`group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[25px] border p-6 transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet ${
                    accent ? 'border-transparent bg-violet text-white' : 'border-night/40 bg-lilac/50 text-night'
                  }`}
                >
                  <Starburst className="absolute left-5 top-5 h-20 w-20" />
                  <span
                    className={`mt-24 self-start rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] ${
                      accent ? 'bg-night/35 text-white' : 'bg-violet text-white'
                    }`}
                  >
                    {offer.pill ?? offer.title}
                  </span>
                  <h3 className="mt-6 font-display text-[clamp(24px,2.4vw,30px)] font-extrabold leading-[1.05] tracking-[-0.04em]">
                    {c.title}
                  </h3>
                  <p className={`mt-3 text-sm leading-[1.6] ${accent ? 'text-white/85' : 'text-night/75'}`}>
                    Full story coming soon.
                  </p>
                  <div className={`mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 ${accent ? 'border-white/25' : 'border-night/15'}`}>
                    <Placeholder dark={accent}>Client</Placeholder>
                    <span aria-hidden="true" className="text-lg transition-transform duration-200 group-hover:translate-x-1">
                      &rarr;
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </RevealSection>
  )
}
