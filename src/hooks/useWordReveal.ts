'use client'

import { useEffect, type RefObject } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'

interface WordRevealOptions {
  /** Hero waits for the preloader lift event instead of ScrollTrigger */
  isHero?: boolean
}

export function useWordReveal(
  containerRef: RefObject<HTMLElement | null>,
  options: WordRevealOptions = {},
) {
  const { isHero = false } = options

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    ensureGsap()
    const reduced = prefersReducedMotion()
    const words = el.querySelectorAll<HTMLElement>('[data-word-reveal]')
    const bodies = el.querySelectorAll<HTMLElement>('[data-body-reveal]')

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(words, { yPercent: 0, opacity: 1 })
        gsap.set(bodies, { y: 0, opacity: 1 })
        return
      }

      if (isHero) {
        gsap.set(words, { yPercent: 110 })
        gsap.set(bodies, { y: 16, opacity: 0 })

        const playHeroReveal = () => {
          gsap.to(words, {
            yPercent: 0,
            duration: 0.85,
            stagger: 0.07,
            ease: 'power3.out',
          })
          gsap.to(bodies, {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
            delay: 0.25,
            ease: 'power3.out',
          })
        }

        if ((window as unknown as { __auvertaHeroRevealed?: boolean }).__auvertaHeroRevealed) {
          playHeroReveal()
          return
        }

        const onReveal = () => {
          playHeroReveal()
        }
        window.addEventListener('auverta:hero-reveal', onReveal, { once: true })
        return () => {
          window.removeEventListener('auverta:hero-reveal', onReveal)
        }
      }

      gsap.set(words, { yPercent: 110 })
      gsap.set(bodies, { y: 16, opacity: 0 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          once: true,
        },
      })

      if (words.length) {
        tl.to(words, {
          yPercent: 0,
          duration: 0.85,
          stagger: 0.07,
          ease: 'power3.out',
          onComplete: () => {
            el.dispatchEvent(new CustomEvent('auverta:words-revealed'))
          },
        })
      } else {
        tl.call(() => {
          el.dispatchEvent(new CustomEvent('auverta:words-revealed'))
        })
      }

      if (bodies.length) {
        tl.to(
          bodies,
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
            ease: 'power3.out',
          },
          words.length ? '-=0.35' : 0,
        )
      }
    }, el)

    return () => ctx.revert()
  }, [containerRef, isHero])
}
