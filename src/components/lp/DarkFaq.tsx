import { Headline } from './Headline'
import { RevealSection } from './RevealSection'

// Dark rounded FAQ panel (Juice LP layout). Native <details>, so it works without JS.
export function DarkFaq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <RevealSection id="faq" className="bg-paper px-[clamp(20px,5vw,72px)] pt-[clamp(52px,6.5vw,88px)] pb-8">
      <div
        data-surface="dark"
        className="mx-auto max-w-[1068px] rounded-[20px] bg-night px-6 py-12 text-white md:px-[12%] md:py-[72px]"
      >
        <Headline parts={['Frequently asked', 'questions', '']} accentClass="text-lime" className="text-[clamp(36px,5vw,56px)] text-white" />
        <ul className="mt-10 border-b border-white/15 md:mt-14">
          {items.map((item, i) => (
            <li key={item.q} data-body-reveal className="border-t border-white/15">
              <details className="group">
                <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-4 py-6 text-white/75 transition-colors hover:text-white group-open:text-white [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-4">
                    <span className="font-mono text-xs text-lime tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-display text-lg font-extrabold tracking-[-0.02em] md:text-xl">{item.q}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-90">
                    &rarr;
                  </span>
                </summary>
                <p className="pb-6 pl-9 text-base leading-[1.6] text-white/75">{item.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  )
}
