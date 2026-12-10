'use client'

import { useEffect, useRef } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'

const TONES = {
  pink: 'bg-pink text-night',
  violet: 'bg-violet text-paper',
  lime: 'bg-lime text-night',
  paper: 'bg-paper text-night',
} as const

/** A slapped-on sticker: pops in with an overshoot when it scrolls into view, straightens up on hover. Decorative. */
export default function VibeSticker({
  text,
  tone,
  rotate,
  className,
  round = false,
}: {
  text: string
  tone: keyof typeof TONES
  rotate: number
  className: string
  round?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    ensureGsap()
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from(el, {
        scale: 0,
        rotation: -24, // on top of the resting CSS `rotate`
        duration: 0.6,
        ease: 'back.out(2.4)',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })
    return () => ctx.revert()
  }, [])

  return (
    // decorative, not clickable: no hover effect (noai #28)
    <div ref={ref} aria-hidden="true" style={{ rotate: `${rotate}deg` }} className={`pointer-events-none absolute z-20 hidden lg:block ${className}`}>
      <span
        className={`block select-none border-2 border-night font-display font-extrabold uppercase leading-none tracking-[-0.02em] shadow-[4px_4px_0_var(--night)] ${
          round
            ? 'flex size-36 items-center justify-center rounded-full p-4 text-center text-[15px]'
            : 'rounded-full px-5 py-3 text-[clamp(15px,1.4vw,20px)]'
        } ${TONES[tone]}`}
      >
        {text}
      </span>
    </div>
  )
}
