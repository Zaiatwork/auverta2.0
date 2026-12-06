import { RevealSection } from './RevealSection'
import { SectionHead } from './SectionHead'

const SECTION = 'px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night'

// "What's included" grid: two columns, an odd last card spans centred at 80% (Juice LP layout).
export function Included({ items, subtitle }: { items: { title: string; body: string }[]; subtitle: string }) {
  return (
    <RevealSection id="included" className={`border-t border-night/10 bg-paper ${SECTION}`}>
      <div className="mx-auto max-w-[1068px]">
        <SectionHead chip="What's included" parts={["What's", 'included', '']} subtitle={subtitle} />
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((item, i) => {
            const wide = items.length % 2 === 1 && i === items.length - 1
            return (
              <article
                key={item.title}
                data-body-reveal
                className={`flex min-h-[210px] flex-col rounded-[25px] border border-night bg-lilac/50 p-7 md:p-9 ${
                  wide ? 'md:col-span-2 md:mx-auto md:w-4/5' : ''
                }`}
              >
                <span className="font-mono text-[11px] tabular-nums text-violet">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 font-display text-[clamp(26px,2.6vw,32px)] font-extrabold leading-[1.05] tracking-[-0.04em]">
                  {item.title}
                </h3>
                <p className="mt-4 max-w-[42ch] text-base leading-[1.6] text-night/80">{item.body}</p>
              </article>
            )
          })}
        </div>
      </div>
    </RevealSection>
  )
}
