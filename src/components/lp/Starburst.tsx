'use client'

import { useEffect, useRef } from 'react'
import { ensureGsap, gsap } from '@/src/lib/motion'

// Pink disc with a white star that turns a quarter as its card scrolls through view (from the Juice LP design).
export function Starburst({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    ensureGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { rotate: 0 },
        { rotate: 90, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <svg ref={ref} viewBox="0 0 80 80" aria-hidden="true" className={className}>
      <circle cx="40" cy="40" r="40" fill="var(--pink)" />
      <path
        d="M40 12 L44 31 L60 20 L49 36 L68 40 L49 44 L60 60 L44 49 L40 68 L36 49 L20 60 L31 44 L12 40 L31 36 L20 20 L36 31 Z"
        fill="#ffffff"
      />
    </svg>
  )
}
