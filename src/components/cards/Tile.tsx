'use client'

import { useRef, useState } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'

export type StudioLens = 'clean' | 'prism' | 'film' | 'bend'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export interface PlayTileProps {
  index: number
  variant: 'brand' | 'character' | 'type'
  indexLabel: string
  eyebrow: string
  caption: string
  imageUrl: string
  lens: StudioLens
  amount: number
}

export default function Tile({
  index,
  variant,
  indexLabel,
  eyebrow,
  caption,
  imageUrl,
  lens,
  amount,
}: PlayTileProps) {
  const tileRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const eyesRef = useRef<SVGGElement>(null)
  const asteriskRef = useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = useState(false)

  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !prefersReducedMotion()

  const onEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !canHover()) return
    setHovered(true)
    ensureGsap()
    if (tileRef.current) {
      gsap.to(tileRef.current, {
        scale: 1.02,
        rotation: 0.8,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (captionRef.current) {
      gsap.to(captionRef.current, {
        y: -3,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (variant === 'type' && asteriskRef.current) {
      gsap.to(asteriskRef.current, {
        rotation: 90,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
  }

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || variant !== 'character' || !canHover()) return
    const tile = tileRef.current
    const eyes = eyesRef.current
    if (!tile || !eyes) return
    const rect = tile.getBoundingClientRect()
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6
    gsap.to(eyes, {
      x: Math.max(-3, Math.min(3, dx)),
      y: Math.max(-3, Math.min(3, dy)),
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const onLeave = () => {
    setHovered(false)
    ensureGsap()
    if (tileRef.current) {
      gsap.to(tileRef.current, {
        scale: 1,
        rotation: 0,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (captionRef.current) {
      gsap.to(captionRef.current, {
        y: 0,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (variant === 'character' && eyesRef.current) {
      gsap.to(eyesRef.current, {
        x: 0,
        y: 0,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (variant === 'type' && asteriskRef.current) {
      gsap.to(asteriskRef.current, {
        rotation: 0,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
  }

  const norm = Math.max(0, Math.min(1, amount / 100))
  const lensFilter =
    lens === 'prism'
      ? `hue-rotate(${Math.round(norm * 28 * (index === 1 ? -1 : 1))}deg) saturate(${(1 + norm * 0.45).toFixed(2)})`
      : lens === 'film'
        ? `contrast(${(1 + norm * 0.28).toFixed(2)}) saturate(${(1 - norm * 0.25).toFixed(2)}) sepia(${(norm * 0.18).toFixed(2)})`
        : undefined

  const bendTransform =
    lens === 'bend'
      ? `perspective(900px) rotateY(${((index - 1) * norm * 12).toFixed(1)}deg) skewY(${((index === 1 ? -1 : 1) * norm * 3.2).toFixed(1)}deg)`
      : undefined

  return (
    <div
      data-play-tile
      data-auva-keepout
      data-tour-target={index === 0 ? 'play-first-tile' : undefined}
      className="relative z-10 flex flex-col"
    >
      <div
        data-play-parallax
        className="will-change-transform transition-transform duration-300 ease-out"
        style={{ transform: bendTransform }}
      >
        <div
          ref={tileRef}
          onPointerEnter={onEnter}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          style={{
            willChange: hovered ? 'transform' : 'auto',
            filter: lensFilter,
          }}
          className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[20px] border border-night/12 bg-night p-7 text-white transition-[filter,box-shadow] duration-300 auverta-card-shadow"
        >
          {/* Full-bleed studio photograph */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${BASE}${imageUrl}`}
            alt={eyebrow}
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />

          {/* Protective contrast scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/90 via-night/45 to-night/25"
          />

          {/* Live Prism & Film studio lens overlays */}
          {lens === 'prism' && norm > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 mix-blend-screen transition-opacity duration-300"
              style={{
                opacity: norm * 0.78,
                background:
                  'radial-gradient(circle at 20% 20%, rgba(186,255,0,0.58), transparent 55%), radial-gradient(circle at 80% 80%, rgba(255,63,164,0.62), transparent 55%)',
              }}
            />
          )}
          {lens === 'film' && norm > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
              style={{
                opacity: norm * 0.7,
                boxShadow: 'inset 0 0 64px rgba(19,13,42,0.75)',
              }}
            />
          )}

          <div className="relative z-20 flex items-center justify-between border-b border-white/15 pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/80">
              {eyebrow}
            </span>
            <span className="font-mono text-[11px] text-lime tabular-nums">{indexLabel}</span>
          </div>

          {variant === 'brand' && (
            <div className="relative z-20 my-auto">
              <p className="font-display text-4xl font-extrabold leading-[0.94] tracking-[-0.04em] text-white uppercase md:text-[44px]">
                BE A LITTLE <span className="text-lime">EXTRA.</span>
              </p>
            </div>
          )}

          {variant === 'character' && (
            <div className="relative z-20 my-auto flex flex-col items-center justify-center gap-5">
              {/* Abstract face study ONLY: two star eyes and a smile, NO body so it never copies Auva */}
              <svg
                viewBox="0 0 180 110"
                className="h-24 w-40 overflow-visible"
                aria-hidden="true"
              >
                <g ref={eyesRef}>
                  <path
                    d="M44 22 L50 37 L66 37 L53 46 L58 62 L44 52 L30 62 L35 46 L22 37 L38 37 Z"
                    fill="#baff00"
                  />
                  <path
                    d="M136 22 L142 37 L158 37 L145 46 L150 62 L136 52 L122 62 L127 46 L114 37 L130 37 Z"
                    fill="#baff00"
                  />
                </g>
                <path
                  d="M66 76 Q90 100 114 76"
                  fill="none"
                  stroke="#faf9fc"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
              <p className="font-display text-2xl font-extrabold tracking-[-0.04em] text-white">
                Good energy only.
              </p>
            </div>
          )}

          {variant === 'type' && (
            <div className="relative z-20 my-auto flex flex-col items-start justify-center gap-3">
              <span
                ref={asteriskRef}
                aria-hidden="true"
                className="inline-block font-display text-6xl font-extrabold leading-none text-lime"
              >
                *
              </span>
              <p className="font-display text-4xl font-extrabold leading-[0.94] tracking-[-0.04em] text-white md:text-[44px]">
                Make some noise.
              </p>
            </div>
          )}

          <span
            aria-hidden="true"
            className="relative z-20 h-0.5 w-8 rounded-full bg-lime/80"
          />
        </div>

        {/* Premotio external hairline caption strip */}
        <div
          ref={captionRef}
          className="mt-3 flex items-baseline justify-between gap-3 border-t border-night/10 pt-2.5 text-night"
        >
          <span className="truncate text-sm font-medium">{caption}</span>
          <span className="shrink-0 font-mono text-[11px] text-violet tabular-nums">
            {indexLabel}
          </span>
        </div>
      </div>
    </div>
  )
}
