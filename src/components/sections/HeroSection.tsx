'use client'

import { useEffect, useRef, useState } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const underlineRef = useRef<SVGPathElement>(null)
  const [heroVisible, setHeroVisible] = useState(false)

  useWordReveal(sectionRef, { isHero: true })

  useEffect(() => {
    ensureGsap()
    const path = underlineRef.current
    const reduced = prefersReducedMotion()

    if (path) {
      const length = path.getTotalLength()
      if (reduced) {
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: 0 })
      } else {
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
      }
    }

    const win = window as unknown as {
      __auvertaPreloaderLifted?: boolean
      __auvertaHeroRevealed?: boolean
    }

    const revealAll = () => {
      setHeroVisible(true)
      if (!reduced && path) {
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.9,
          delay: 0.45,
          ease: 'power3.out',
        })
      }
    }

    if (reduced || win.__auvertaHeroRevealed) {
      queueMicrotask(revealAll)
      return
    }

    if (win.__auvertaPreloaderLifted) {
      queueMicrotask(() => setHeroVisible(true))
    }

    const onLift = () => {
      setHeroVisible(true)
    }
    const onHeroReveal = () => {
      revealAll()
    }

    window.addEventListener('auverta:preloader-lift', onLift, { once: true })
    window.addEventListener('auverta:hero-reveal', onHeroReveal, { once: true })
    const failsafe = window.setTimeout(revealAll, 4000)

    return () => {
      window.clearTimeout(failsafe)
      window.removeEventListener('auverta:preloader-lift', onLift)
      window.removeEventListener('auverta:hero-reveal', onHeroReveal)
    }
  }, [])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className={`relative flex min-h-screen flex-col justify-between bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)] px-[clamp(20px,5vw,72px)] pt-24 pb-8 text-night transition-opacity duration-300 md:pt-28 md:pb-10 ${
        heroVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center">
        {/* Centered Hero content */}
        <div
          data-auva-keepout
          className="mx-auto flex max-w-[920px] flex-col items-center text-center"
        >
          <p
            data-body-reveal
            className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60"
          >
            <span>Independent minds</span>
            <span aria-hidden="true">&middot;</span>
            <span>Small studio</span>
            <span aria-hidden="true">&middot;</span>
            <span>Big energy</span>
          </p>

          <div data-tour-target="hero-headline" className="w-full text-center">
            <WordReveal
              as="h1"
              ariaLabel="A little bold. A lot of possibility."
              className="mt-5 text-[clamp(48px,12vw,72px)] text-night md:text-[clamp(56px,8.6vw,132px)]"
              lines={[
                { segments: [{ text: 'A little bold.' }] },
                { segments: [{ text: 'A lot of' }] },
                {
                  segments: [
                    {
                      text: '(possibility).',
                      className: 'text-violet',
                      underline: (
                        <svg
                          viewBox="0 0 420 26"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.18em] w-full overflow-visible"
                        >
                          <path
                            ref={underlineRef}
                            d="M4 17 C92 6, 224 4, 414 14"
                            stroke="#baff00"
                            strokeWidth="10"
                            strokeLinecap="round"
                          />
                        </svg>
                      ),
                    },
                  ],
                },
              ]}
            />
          </div>

          <p
            data-body-reveal
            className="mx-auto mt-7 max-w-[46ch] text-center text-base leading-[1.6] text-night/75 md:text-lg"
          >
            We turn ambitious businesses into brands people feel, remember, and choose — brand,
            web, and growth under one roof.
          </p>

          <div
            data-body-reveal
            data-tour-target="hero-actions"
            className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-7"
          >
            <ConnectButton
              href="#cta"
              size="md"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#cta', 1.4, 0)
              }}
            >
              Let&apos;s make something
            </ConnectButton>

            <a
              href="#super-powers"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#super-powers', 1.25, 0)
              }}
              className="group inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm font-semibold text-night/80 transition-colors hover:text-violet"
            >
              <span>Explore Super Powers</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-y-0.5"
              >
                &rarr;
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom hairline strip */}
      <div
        data-body-reveal
        className="mx-auto mt-6 flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-night/10 pt-5"
      >
        <p className="text-sm font-medium text-night/70">
          Brand thinking &middot; Digital making &middot; Human connection
        </p>
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault()
            scrollToTarget('#about', 1.15, -16)
          }}
          className="inline-flex min-h-[40px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-night/70 transition-colors hover:text-violet"
        >
          <span>Scroll to get to know us</span>
          <span aria-hidden="true">&darr;</span>
        </a>
      </div>
    </section>
  )
}
