'use client'

import { useEffect, useState, type RefObject } from 'react'
import { ensureGsap, gsap, ScrollTrigger } from '@/src/lib/motion'

/**
 * Listens for the window CustomEvent("auva:focus") dispatched when a card-level stop activates.
 */
export function useAuvaCardFocus(): string | null {
  const [focusedId, setFocusedId] = useState<string | null>(null)

  useEffect(() => {
    const onFocus = (e: Event) => {
      const detail = (e as CustomEvent<string | null>).detail
      setFocusedId(detail ?? null)
    }
    window.addEventListener('auva:focus', onFocus)
    return () => window.removeEventListener('auva:focus', onFocus)
  }, [])

  return focusedId
}

/**
 * 02 SUPER POWERS: Fan-to-row scrubbed ScrollTrigger + art panel icon parallax.
 */
export function useSuperPowerCardsMotion(
  sectionRef: RefObject<HTMLElement | null>,
  gridRef: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const section = sectionRef.current
    const grid = gridRef.current
    if (!section || !grid) return

    ensureGsap()

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-sp-card]'))
    const icons = Array.from(grid.querySelectorAll<HTMLElement>('[data-sp-icon]'))
    const metas = Array.from(grid.querySelectorAll<HTMLElement>('[data-sp-meta]'))
    if (cards.length === 0) return

    const mm = gsap.matchMedia()

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Stack middle card on top initially
        cards.forEach((card, idx) => {
          card.style.zIndex = idx === 1 ? '12' : '10'
        })

        // Initial fan state computed relative to grid center
        gsap.set(cards, {
          transformOrigin: 'bottom center',
          x: (index: number, target: Element) => {
            const gridRect = grid.getBoundingClientRect()
            const cardRect = target.getBoundingClientRect()
            const gridCenter = gridRect.left + gridRect.width / 2
            const cardCenter = cardRect.left + cardRect.width / 2
            // Offset slightly so stacked cards peek cleanly (-18, 0, +18)
            const peek = index === 0 ? -16 : index === 2 ? 16 : 0
            return gridCenter - cardCenter + peek
          },
          rotation: (index: number) => (index === 0 ? -7 : index === 2 ? 7 : 0),
          scale: 0.92,
        })

        gsap.set(metas, { opacity: 0, y: 18 })

        const fanTl = gsap.timeline({
          scrollTrigger: {
            trigger: grid,
            start: 'top 75%',
            end: 'top 25%',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })

        fanTl.to(cards, {
          x: 0,
          rotation: 0,
          scale: 1,
          ease: 'power2.out',
        })

        // Reveal card text & tags as fan completes
        gsap.to(metas, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 45%',
            once: true,
          },
        })

        // Art panel icon parallax across the section
        icons.forEach((icon) => {
          gsap.fromTo(
            icon,
            { yPercent: -10 },
            {
              yPercent: 10,
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        })
      }, section)

      return () => ctx.revert()
    })

    // Mobile: simple reveal
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 80%',
              once: true,
            },
          },
        )
      }, section)
      return () => ctx.revert()
    })

    // Reduced motion: plain fade
    mm.add('(prefers-reduced-motion: reduce)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          cards,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.4,
            scrollTrigger: {
              trigger: grid,
              start: 'top 85%',
              once: true,
            },
          },
        )
      }, section)
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [sectionRef, gridRef])
}

/**
 * 03 PROCESS: Pinned 2.5-screen sequence on desktop, center-viewport activation on mobile/reduced motion.
 */
export function useProcessSequenceMotion(
  sectionRef: RefObject<HTMLElement | null>,
  progressLineRef: RefObject<HTMLDivElement | null>,
  onActiveChange: (index: number) => void,
) {
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    ensureGsap()
    const cards = Array.from(section.querySelectorAll<HTMLElement>('[data-proc-card]'))
    if (cards.length === 0) return

    const mm = gsap.matchMedia()
    let lastIndex = -1

    const activate = (index: number) => {
      if (index === lastIndex) return
      lastIndex = index
      onActiveChange(index)
      const stopId = `proc-${index + 1}`
      window.dispatchEvent(new CustomEvent('auva:focus', { detail: stopId }))
    }

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const line = progressLineRef.current
        if (line) {
          gsap.set(line, { scaleX: 0, transformOrigin: 'left center' })
        }

        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=250%',
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => activate(0),
          onEnterBack: () => activate(2),
          onUpdate: (self) => {
            const p = self.progress
            if (line) {
              gsap.set(line, { scaleX: p })
            }
            const idx = p < 0.333 ? 0 : p < 0.666 ? 1 : 2
            activate(idx)
          },
          onLeave: () => {
            window.dispatchEvent(new CustomEvent('auva:focus', { detail: null }))
          },
          onLeaveBack: () => {
            window.dispatchEvent(new CustomEvent('auva:focus', { detail: null }))
          },
        })
      }, section)

      return () => ctx.revert()
    })

    // Mobile & reduced motion: no pin; stack in 1 column, each activates as it crosses viewport center
    mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
      const ctx = gsap.context(() => {
        if (progressLineRef.current) {
          gsap.set(progressLineRef.current, { scaleX: 1 })
        }
        cards.forEach((card, idx) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 60%',
            end: 'bottom 40%',
            onEnter: () => activate(idx),
            onEnterBack: () => activate(idx),
          })
        })
      }, section)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [sectionRef, progressLineRef, onActiveChange])
}

/**
 * 04 PLAY WALL: Staggered parallax tiles + rotated entrance.
 */
export function usePlayWallMotion(
  sectionRef: RefObject<HTMLElement | null>,
  gridRef: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const section = sectionRef.current
    const grid = gridRef.current
    if (!section || !grid) return

    ensureGsap()
    const tiles = Array.from(grid.querySelectorAll<HTMLElement>('[data-play-tile]'))
    if (tiles.length === 0) return

    const mm = gsap.matchMedia()

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // Entrance: rotate -3 / 0 / +3 deg -> 0, scale 0.94 -> 1
        gsap.fromTo(
          tiles,
          {
            rotation: (idx: number) => (idx === 0 ? -3 : idx === 2 ? 3 : 0),
            scale: 0.94,
            opacity: 0,
          },
          {
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 80%',
              once: true,
            },
          },
        )

        // Scrubbed staggered parallax: yPercent -8, 0, +8
        const targets = [-8, 0, 8]
        tiles.forEach((tile, idx) => {
          const inner = tile.querySelector<HTMLElement>('[data-play-parallax]')
          if (!inner || targets[idx] === 0) return
          gsap.fromTo(
            inner,
            { yPercent: -targets[idx] * 0.5 },
            {
              yPercent: targets[idx],
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          )
        })
      }, section)

      return () => ctx.revert()
    })

    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          tiles,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: grid,
              start: 'top 82%',
              once: true,
            },
          },
        )
      }, section)
      return () => ctx.revert()
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          tiles,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.4,
            scrollTrigger: {
              trigger: grid,
              start: 'top 85%',
              once: true,
            },
          },
        )
      }, section)
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [sectionRef, gridRef])
}
