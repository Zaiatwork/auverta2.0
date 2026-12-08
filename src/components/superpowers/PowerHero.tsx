'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { type Offer, lpHref } from '@/content/offers'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

// Home hero layout with this Super Power's copy. No bottom border or colour change, so it runs straight into the ticker below.
export function PowerHero({ offer: o }: { offer: Offer }) {
  const sectionRef = useRef<HTMLElement>(null)
  const underlineRef = useRef<SVGPathElement>(null)
  useWordReveal(sectionRef)

  useEffect(() => {
    const path = underlineRef.current
    if (!path) return
    ensureGsap()
    const length = path.getTotalLength()
    if (prefersReducedMotion()) return void gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 })
    const tween = gsap.fromTo(
      path,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: 0.9, delay: 0.6, ease: 'power3.out' },
    )
    return () => void tween.kill()
  }, [])

  const jump = (target: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToTarget(target, 1.25, -24)
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-between bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)] px-[clamp(20px,5vw,72px)] pt-24 pb-8 text-night md:pt-28 md:pb-10"
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center">
        <div data-auva-keepout className="mx-auto flex max-w-[920px] flex-col items-center text-center">
          <p data-body-reveal className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">
            <span>Super Power</span>
            <span aria-hidden="true">&middot;</span>
            <span>{o.label ?? o.title}</span>
          </p>

          <WordReveal
            as="h1"
            ariaLabel={`${o.headline[0]} ${o.headline[1]} ${o.headline[2]}`}
            className="mt-5 w-full text-[clamp(48px,12vw,72px)] text-night md:text-[clamp(56px,8.6vw,132px)]"
            lines={[
              { segments: [{ text: o.headline[0] }] },
              {
                segments: [
                  {
                    text: `(${o.headline[1]})`,
                    className: 'text-violet',
                    underline: (
                      <svg viewBox="0 0 420 26" fill="none" aria-hidden="true" className="pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.18em] w-full overflow-visible">
                        <path ref={underlineRef} d="M4 17 C92 6, 224 4, 414 14" stroke="#baff00" strokeWidth="10" strokeLinecap="round" />
                      </svg>
                    ),
                  },
                  { text: o.headline[2] },
                ],
              },
            ]}
          />

          <p data-body-reveal className="mx-auto mt-7 max-w-[46ch] text-center text-base leading-[1.6] text-night/75 md:text-lg">
            {o.intro}
          </p>

          <div data-body-reveal className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            <ConnectButton href="#cta" size="md" onClick={jump('#cta')}>
              Let&apos;s make something
            </ConnectButton>
            <Link
              href={lpHref(o.slug)}
              className="group inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm font-semibold text-night/80 transition-colors hover:text-violet"
            >
              <span>Start a project</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      <div data-body-reveal className="mx-auto mt-6 flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 pt-5">
        <p className="text-sm font-medium text-night/70">{o.short}</p>
        <a
          href="#what-we-do"
          onClick={jump('#what-we-do')}
          className="inline-flex min-h-[40px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-night/70 transition-colors hover:text-violet"
        >
          <span>Scroll to see what we do</span>
          <span aria-hidden="true">&darr;</span>
        </a>
      </div>
    </section>
  )
}
