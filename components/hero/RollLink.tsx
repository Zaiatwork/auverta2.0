'use client'
// Nav link with premotio's hover: the letters roll up and stretch out while a copy rolls in from below with a small
// overshoot, one letter after another. Timings are the --roll-* tokens (sampled on premotio.com). Reduced motion: none.
import Link from 'next/link'
import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap'

const token = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))

export default function RollLink({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const { contextSafe } = useGSAP({ scope: ref })

  const roll = contextSafe(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const shift = token('--roll-shift'), stretch = token('--roll-stretch'), stagger = token('--roll-stagger')
    gsap.fromTo('[data-out]', { yPercent: 0, scaleY: 1 },
      { yPercent: -shift, scaleY: stretch, duration: token('--roll-out'), ease: 'power3.out', stagger, overwrite: true })
    // y: 0 clears the inline translateY(135%) GSAP parsed as px, so yPercent alone carries the move
    gsap.fromTo('[data-in]', { y: 0, yPercent: shift, scaleY: stretch },
      { yPercent: 0, scaleY: 1, duration: token('--roll-in'), ease: 'back.out(1.7)', stagger, overwrite: true })
  })

  const chars = [...label]
  return (
    <Link ref={ref} href={href} onPointerEnter={roll} aria-label={label}
      className="flex h-btn-h items-center text-nav font-medium text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night">
      <span aria-hidden className="relative block overflow-hidden py-[0.125rem]">
        <span className="flex">{chars.map((c, i) => <span key={i} data-out className="inline-block whitespace-pre">{c}</span>)}</span>
        <span className="absolute inset-x-0 top-[0.125rem] flex">
          {/* start below via inline transform (not a translate-* class): GSAP owns transform, a class would stack on top */}
          {chars.map((c, i) => <span key={i} data-in className="inline-block whitespace-pre" style={{ transform: 'translateY(135%)' }}>{c}</span>)}
        </span>
      </span>
    </Link>
  )
}
