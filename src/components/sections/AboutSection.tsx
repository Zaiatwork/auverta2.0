'use client'

import { useEffect, useRef } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useWordReveal(sectionRef)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    ensureGsap()
    if (prefersReducedMotion()) return

    const items = section.querySelectorAll<HTMLElement>('[data-about-reveal]')
    if (!items.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative border-t border-night/10 bg-paper bg-[radial-gradient(ellipse_at_78%_30%,rgba(238,235,246,0.72),transparent_62%)] px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night"
    >
      <div className="mx-auto grid max-w-[1280px] items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        {/* Left column: editorial chapter index + asymmetric display statement */}
        <div data-auva-keepout className="flex flex-col items-start">
          <WordReveal
            as="h2"
            ariaLabel="Not another agency."
            className="max-w-[14ch] text-[clamp(40px,5.4vw,78px)] text-night"
            lines={[
              { segments: [{ text: 'Not another' }] },
              { segments: [{ text: 'agency.', className: 'text-violet' }] },
            ]}
          />
          <p data-about-reveal className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">
            Auverta. Say it: aw-VUR-tuh.
          </p>
        </div>

        {/* Right column: studio manifesto prose + smooth jump to Super Powers */}
        <div
          data-auva-keepout
          className="flex max-w-[54ch] flex-col items-start lg:pt-9"
        >
          <p
            data-about-reveal
            className="text-base leading-[1.68] text-night/80 md:text-lg"
          >
            Agencies love big words and bigger slide decks. We love good ideas and straight talk.
          </p>

          <p
            data-about-reveal
            className="mt-5 text-base leading-[1.68] text-night/70 md:text-lg"
          >
            We&rsquo;re a small team of curious thinkers and detail-obsessed makers, and we treat every
            brand like it&rsquo;s the only one in the room. No cookie-cutter plans. No jargon. Just
            fresh thinking, made with care, made for you.
          </p>

          <div data-about-reveal className="mt-8">
            <a
              href="#super-powers"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#super-powers', 1.25, 0)
              }}
              className="group inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap border-b border-night/25 pb-1.5 text-sm font-semibold text-night transition-colors duration-200 hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              <span>See what we&rsquo;re good at</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
              >
                &rarr;
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
