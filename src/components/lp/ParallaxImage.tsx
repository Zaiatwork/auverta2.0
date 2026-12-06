'use client'

import { useEffect, useRef } from 'react'
import { ensureGsap, gsap } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Image that fades/scales in, then drifts slightly with scroll. Oversized (scale 1.12) inside overflow-hidden so edges never show.
// Parallax only on fine pointers without reduced motion; touch devices get the reveal only.
export function ParallaxImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const frame = frameRef.current
    const img = imgRef.current
    if (!frame || !img) return
    ensureGsap()
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        img,
        { opacity: 0, scale: 1.2 },
        { opacity: 1, scale: 1.12, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: frame, start: 'top 85%', once: true } },
      )
    })
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      gsap.fromTo(
        img,
        { yPercent: -5 },
        { yPercent: 5, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
      )
    })
    return () => mm.revert()
  }, [])

  return (
    <div ref={frameRef} className={`relative overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={`${BASE}${src}`}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover will-change-transform"
      />
    </div>
  )
}
