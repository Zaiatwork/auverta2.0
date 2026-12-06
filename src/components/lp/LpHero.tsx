import Link from 'next/link'
import type { ReactNode } from 'react'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { Headline } from './Headline'
import { RevealSection } from './RevealSection'

// Hero pattern shared by landing, service and case pages: big headline with (accent), intro, actions.
export function LpHero({
  parts,
  intro,
  cta,
  secondary,
  children,
}: {
  parts: [string, string, string]
  intro: string
  cta: { label: string; href: string }
  secondary?: { label: string; href: string }
  children?: ReactNode
}) {
  return (
    <RevealSection className="relative bg-paper bg-[radial-gradient(ellipse_at_30%_40%,rgba(238,235,246,0.95),transparent_62%)] px-[clamp(20px,5vw,72px)] pt-28 pb-[clamp(52px,6.5vw,88px)] text-night md:pt-36">
      <div className="mx-auto max-w-[1280px]">
        <Headline
          as="h1"
          parts={parts}
          underline
          className="max-w-[16ch] text-[clamp(44px,11vw,64px)] md:text-[clamp(56px,7.4vw,112px)]"
        />
        <p data-body-reveal className="mt-7 max-w-[52ch] text-base leading-[1.6] text-night/75 md:text-lg">
          {intro}
        </p>
        <div data-body-reveal className="mt-8 flex flex-wrap items-center gap-5 sm:gap-7">
          <ConnectButton href={cta.href} size="md">
            {cta.label}
          </ConnectButton>
          {secondary && (
            <Link
              href={secondary.href}
              className="group inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap border-b border-night/25 pb-1.5 text-sm font-semibold text-night transition-colors duration-200 hover:border-violet hover:text-violet"
            >
              <span>{secondary.label}</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                &rarr;
              </span>
            </Link>
          )}
        </div>
        {children}
      </div>
    </RevealSection>
  )
}
