'use client'

import { useRef, useState } from 'react'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

export interface SuperPowerCardProps {
  stopId: string
  numberLabel: string
  title: string
  headline: string
  description: string
  tags: string
  panelTone: 'violet' | 'lime' | 'blush'
  imageUrl: string
  isFocused: boolean
  isDimmed: boolean
}

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export default function Card({
  stopId,
  numberLabel,
  title,
  headline,
  description,
  tags,
  panelTone,
  imageUrl,
  isFocused,
  isDimmed,
}: SuperPowerCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)
  const leftCardIconRef = useRef<SVGRectElement>(null)
  const rightCardIconRef = useRef<SVGRectElement>(null)
  const arrowCircleRef = useRef<HTMLSpanElement>(null)
  const arrowGlyphRef = useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = useState(false)
  const [touchActive, setTouchActive] = useState(false)

  const panelStyles = {
    violet: 'bg-violet text-white',
    lime: 'bg-lime text-night',
    blush: 'bg-blush text-night',
  }[panelTone]

  const isPointerFine = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !prefersReducedMotion()

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse' || !isPointerFine()) return
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rotateY = (px - 0.5) * 10
    const rotateX = (0.5 - py) * 10

    ensureGsap()
    gsap.to(card, {
      transformPerspective: 900,
      rotateX,
      rotateY,
      y: -6,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    })

    if (glareRef.current) {
      glareRef.current.style.opacity = '1'
      glareRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.16), transparent 60%)`
    }
  }

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse' || !isPointerFine()) return
    setHovered(true)
    ensureGsap()
    if (leftCardIconRef.current && rightCardIconRef.current) {
      gsap.to(leftCardIconRef.current, {
        rotation: -18,
        transformOrigin: '50% 80%',
        duration: 0.35,
        ease: 'power3.out',
      })
      gsap.to(rightCardIconRef.current, {
        rotation: 18,
        transformOrigin: '50% 80%',
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (arrowCircleRef.current && arrowGlyphRef.current) {
      gsap.to(arrowCircleRef.current, {
        backgroundColor: '#5a1cff',
        borderColor: '#5a1cff',
        color: '#ffffff',
        duration: 0.3,
        ease: 'power3.out',
      })
      gsap.to(arrowGlyphRef.current, {
        rotation: -45,
        duration: 0.3,
        ease: 'power3.out',
      })
    }
  }

  const handlePointerLeave = () => {
    setHovered(false)
    const card = cardRef.current
    if (!card) return
    ensureGsap()
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      y: isFocused ? -8 : 0,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    })
    if (glareRef.current) {
      glareRef.current.style.opacity = '0'
    }
    if (leftCardIconRef.current && rightCardIconRef.current) {
      gsap.to(leftCardIconRef.current, {
        rotation: -12,
        duration: 0.35,
        ease: 'power3.out',
      })
      gsap.to(rightCardIconRef.current, {
        rotation: 12,
        duration: 0.35,
        ease: 'power3.out',
      })
    }
    if (arrowCircleRef.current && arrowGlyphRef.current) {
      gsap.to(arrowCircleRef.current, {
        backgroundColor: 'transparent',
        borderColor: 'rgba(19,13,42,0.16)',
        color: '#130d2a',
        duration: 0.3,
        ease: 'power3.out',
      })
      gsap.to(arrowGlyphRef.current, {
        rotation: 0,
        duration: 0.3,
        ease: 'power3.out',
      })
    }
  }

  const activeVisual = isFocused || touchActive

  return (
    <div
      data-sp-card
      data-auva-stop={stopId}
      data-auva-keepout
      className="relative z-10 flex flex-col"
    >
      <a
        ref={cardRef}
        href="#cta"
        onClick={(e) => {
          e.preventDefault()
          if (window.matchMedia('(hover: none)').matches) {
            setTouchActive((v) => !v)
            window.dispatchEvent(new CustomEvent('auva:focus', { detail: stopId }))
            return
          }
          scrollToTarget('#cta', 1.35, 0)
        }}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        aria-label={`${title} — ${headline}`}
        style={{
          willChange: hovered || activeVisual ? 'transform' : 'auto',
          transform:
            activeVisual && !hovered ? 'translateY(-8px)' : isDimmed ? 'scale(0.98)' : undefined,
          opacity: isDimmed ? 0.58 : 1,
        }}
        className={`group relative flex flex-1 flex-col overflow-hidden rounded-[24px] border bg-white text-night transition-[opacity,box-shadow,transform,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-violet focus-visible:outline-offset-4 ${
          activeVisual ? 'border-violet ring-1 ring-violet/30' : 'border-night/10'
        } ${hovered ? 'auverta-card-shadow-hover' : 'auverta-card-shadow'}`}
      >
        {/* Pointer glare overlay */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300"
        />

        {/* Top studio visual + minimal line icon */}
        <div className={`relative flex h-52 items-center justify-center overflow-hidden ${panelStyles}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${BASE}${imageUrl}`}
            alt=""
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
              panelTone === 'violet'
                ? 'opacity-35 mix-blend-luminosity'
                : panelTone === 'lime'
                  ? 'opacity-28 mix-blend-multiply'
                  : 'opacity-32 mix-blend-multiply'
            }`}
          />
          <div data-sp-icon className="relative z-10 will-change-transform">
            <svg
              width="96"
              height="78"
              viewBox="0 0 104 84"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="overflow-visible"
            >
              <rect
                ref={leftCardIconRef}
                x="16"
                y="18"
                width="34"
                height="46"
                rx="8"
                stroke="currentColor"
                strokeWidth="2.1"
                transform="rotate(-12 33 54)"
              />
              <rect
                ref={rightCardIconRef}
                x="54"
                y="18"
                width="34"
                height="46"
                rx="8"
                stroke="currentColor"
                strokeWidth="2.1"
                transform="rotate(12 71 54)"
              />
              <rect
                x="35"
                y="12"
                width="34"
                height="46"
                rx="8"
                fill={panelTone === 'violet' ? '#5a1cff' : panelTone === 'lime' ? '#baff00' : '#facce5'}
                stroke="currentColor"
                strokeWidth="2.3"
              />
            </svg>
          </div>
        </div>

        {/* Card body */}
        <div data-sp-meta className="flex flex-1 flex-col justify-between p-7 md:p-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/55 tabular-nums">
              {numberLabel}
            </p>
            <h3 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-night">
              {title}
            </h3>
            <p className="mt-3 text-lg font-semibold leading-snug text-night">{headline}</p>
            <p className="mt-2 text-sm leading-relaxed text-night/70">{description}</p>
          </div>

          <div className="mt-7">
            <div className="h-px w-full bg-night/10" />
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-night/65">
                {tags}
              </span>
              <span
                ref={arrowCircleRef}
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-night/15 text-night transition-colors"
              >
                <span ref={arrowGlyphRef} className="inline-block text-base leading-none">
                  &rarr;
                </span>
              </span>
            </div>
          </div>
        </div>
      </a>
    </div>
  )
}
