import Link from 'next/link'
import { SITE } from '@/content/site'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { Headline } from './Headline'
import { RevealSection } from './RevealSection'

// Closing CTA panel (Juice LP layout) plus "keep exploring" links so no page is a dead end.
export function ClosingPanel({
  subject,
  related,
}: {
  subject: string
  related: { label: string; href: string }[]
}) {
  return (
    <RevealSection id="contact" className="bg-paper px-[clamp(20px,5vw,72px)] pt-4 pb-[clamp(52px,6.5vw,88px)]">
      <div
        data-surface="dark"
        className="relative mx-auto flex min-h-[360px] max-w-[1068px] flex-col items-center justify-center overflow-hidden rounded-[14px] bg-night px-6 py-16 text-center text-white md:px-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-0 select-none font-display text-[130px] leading-none text-violet md:left-14 md:text-[230px]"
        >
          &rdquo;
        </span>
        <div className="relative z-10 flex flex-col items-center">
          <Headline
            parts={["Got a good feeling? Let's", 'follow', 'it.']}
            accentClass="text-lime"
            className="max-w-[16ch] text-[clamp(36px,5vw,64px)] text-white"
          />
          <div data-body-reveal className="mt-8 flex flex-col items-center gap-3">
            <ConnectButton href={`mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`} variant="white" size="lg">
              Get started
            </ConnectButton>
            <a href={`mailto:${SITE.email}`} className="font-mono text-xs text-white/70 transition-colors hover:text-white">
              {SITE.email}
            </a>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <nav aria-label="Keep exploring" className="mx-auto mt-10 max-w-[1068px]">
          <ul data-body-reveal className="flex flex-wrap gap-3">
            {related.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-night/15 px-5 text-sm font-semibold text-night transition-colors hover:border-violet hover:text-violet"
                >
                  {r.label}
                  <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </RevealSection>
  )
}
