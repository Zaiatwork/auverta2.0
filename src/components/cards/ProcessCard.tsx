'use client'

import { useEffect, useRef } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export interface ProcessCardProps {
  stopId: string
  stepNumber: string
  stepLabel: string
  title: string
  body: string
  imageUrl: string
  active: boolean
  onSelect?: () => void
}

export default function ProcessCard({
  stopId,
  stepNumber,
  stepLabel,
  title,
  body,
  imageUrl,
  active,
  onSelect,
}: ProcessCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const card = cardRef.current
    const fill = fillRef.current
    if (!card || !fill) return

    ensureGsap()
    const reduced = prefersReducedMotion()

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(fill, { scaleY: active ? 1 : 0 })
        gsap.set(card, { y: active ? -6 : 0, opacity: active ? 1 : 0.72 })
        return
      }

      gsap.to(fill, {
        scaleY: active ? 1 : 0,
        duration: 0.55,
        ease: 'power3.out',
      })

      gsap.to(card, {
        y: active ? -10 : 0,
        opacity: active ? 1 : 0.72,
        duration: 0.55,
        ease: 'power3.out',
      })
    }, card)

    return () => ctx.revert()
  }, [active])

  return (
    <div
      ref={cardRef}
      data-proc-card
      data-tour-target={stopId}
      data-auva-keepout
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect()
              }
            }
          : undefined
      }
      style={{
        willChange: active ? 'transform' : 'auto',
      }}
      className="group relative z-10 flex cursor-pointer flex-col text-white"
    >
      {/* Full-bleed photographic stage frame */}
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-[20px] border bg-night transition-colors duration-300 auverta-card-shadow ${
          active ? 'border-lime/70 ring-1 ring-lime/35' : 'border-white/14 group-hover:border-white/30'
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${BASE}${imageUrl}`}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Measured Night scrim for guaranteed contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/95 via-night/55 to-night/15"
        />

        {/* Rising violet tint veil on active step */}
        <div
          ref={fillRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-bottom bg-violet/45 mix-blend-screen"
          style={{ transform: 'scaleY(0)' }}
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-7">
          <div className="flex items-center justify-between border-b border-white/15 pb-3">
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.16em] tabular-nums transition-colors ${
                active ? 'text-lime' : 'text-white/75'
              }`}
            >
              {stepLabel}
            </span>
            <span className="font-mono text-[11px] text-white/55 tabular-nums">
              {stepNumber}
            </span>
          </div>

          <div>
            <h3 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-white md:text-4xl">
              {title}
            </h3>
            <p className="mt-2.5 text-sm leading-[1.6] text-white/85 md:text-base">{body}</p>
          </div>
        </div>
      </div>

      {/* Matching external hairline footer strip */}
      <div className="mt-3 flex items-baseline justify-between border-t border-white/12 pt-2.5">
        <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-lime' : 'text-white/50'}`}>
          {stepNumber}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
          {active ? 'Active Stage' : 'Click to inspect'}
        </span>
      </div>
    </div>
  )
}
