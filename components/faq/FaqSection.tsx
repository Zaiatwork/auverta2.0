import { FAQS } from '@/content/faq'
import { EYEBROW } from '@/content/sections'
import SectionHeading from '@/components/ui/SectionHeading'

/** Native <details>: keyboard and screen-reader complete without any script.
 *  Item type follows premotio's feature list (design-spec/customization.json): number chip, 24-36px title, 16px/600 text. */
export default function FaqSection() {
  return (
    <section id="faq" className="bg-white px-layout py-section text-night">
      <div className="mx-auto max-w-content">
        <SectionHeading eyebrow={EYEBROW.faq} title="FAQs" className="rise" titleClassName="text-violet" />

        <div className="mt-s6 border-t border-night/15">
          {FAQS.map((f, i) => (
            <details key={f.q} className="rise group border-b border-night/15">
              <summary className="flex cursor-pointer list-none items-center gap-feature-gap py-s3 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet [&::-webkit-details-marker]:hidden">
                <span className="w-chip-w shrink-0">
                  <span className="inline-block rounded-pill border border-night px-chip-x py-chip-y text-nav font-medium tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <span className="flex-1 text-feature font-medium">{f.q}</span>
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-pill border border-night/25 text-xl leading-none transition-transform duration-(--duration-base) group-open:rotate-45 group-open:bg-night group-open:text-white">+</span>
              </summary>
              {/* indent = chip column + gap, so the answer lines up with the question */}
              <p className="max-w-[70ch] pb-s4 pl-[calc(var(--spacing-chip-w)+var(--spacing-feature-gap))] text-caption font-semibold text-night/80">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
