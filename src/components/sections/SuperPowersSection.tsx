'use client'

import { useEffect, useRef, useState } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { useAuvaCardFocus } from '@/src/hooks/useCardMotion'
import { prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

type FormationKey = 'deck' | 'grid' | 'trail' | 'ring' | 'roll' | 'field'

interface CategorySpec {
  id: FormationKey
  stopId: string
  index: string
  label: string
  formationName: string
  headline: string
  deliverables: string
  accentImage: string
}

const CATEGORIES: CategorySpec[] = [
  {
    id: 'deck',
    stopId: 'sp-brand',
    index: '01',
    label: 'Brand',
    formationName: 'Fanned Deck',
    headline: 'Make your business unmistakable.',
    deliverables: 'Strategy · Identity · Voice · Direction',
    accentImage: '/images/branding.webp',
  },
  {
    id: 'grid',
    stopId: 'sp-web',
    index: '02',
    label: 'Web',
    formationName: 'Editorial Grid',
    headline: 'Digital homes built to convert curiosity.',
    deliverables: 'UI-UX · Engineering · Speed · Systems',
    accentImage: '/images/super-power/web.webp',
  },
  {
    id: 'trail',
    stopId: 'sp-growth',
    index: '03',
    label: 'Growth',
    formationName: 'Momentum Trail',
    headline: 'Less noise. More of the right attention.',
    deliverables: 'Campaigns · SEO · Launches · Social',
    accentImage: '/images/super-power/digital-marketing.webp',
  },
  {
    id: 'ring',
    stopId: 'sp-brand',
    index: '04',
    label: 'AI Content',
    formationName: 'Orbital Ring',
    headline: 'Visual worlds scaled without losing taste.',
    deliverables: 'Art Direction · Synthesis · Pipelines',
    accentImage: '/images/super-power/ai-content.webp',
  },
  {
    id: 'roll',
    stopId: 'sp-web',
    index: '05',
    label: 'Motion',
    formationName: 'Film Roll',
    headline: 'Interfaces and stories in living motion.',
    deliverables: 'Micro-kinetics · Scroll · Interactive',
    accentImage: '/images/workflow/framer-card.jpg',
  },
  {
    id: 'field',
    stopId: 'sp-growth',
    index: '06',
    label: 'Strategy',
    formationName: 'Spatial Field',
    headline: 'Sharp positioning before a single pixel moves.',
    deliverables: 'Research · Audits · Architecture',
    accentImage: '/images/super-power/seo.webp',
  },
]

interface StageCard {
  id: string
  image: string
  caption: string
  tag: string
}

const STAGE_CARDS: StageCard[] = [
  {
    id: 'c1',
    image: '/images/branding.webp',
    caption: 'Brand Identity',
    tag: '01',
  },
  {
    id: 'c2',
    image: '/images/super-power/web.webp',
    caption: 'Web Flagship',
    tag: '02',
  },
  {
    id: 'c3',
    image: '/images/super-power/digital-marketing.webp',
    caption: 'Growth Campaign',
    tag: '03',
  },
  {
    id: 'c4',
    image: '/images/super-power/ai-content.webp',
    caption: 'AI Visual Systems',
    tag: '04',
  },
  {
    id: 'c5',
    image: '/images/workflow/framer-card.jpg',
    caption: 'Motion Craft',
    tag: '05',
  },
  {
    id: 'c6',
    image: '/images/articles/art-02.jpg',
    caption: 'Design Systems',
    tag: '06',
  },
]

interface Pose {
  x: number
  y: number
  rot: number
  scale: number
  z: number
  opacity: number
}

// Compute crisp compositor-only target poses (px offset from stage center) for each Premotio formation
function getCardPose(formation: FormationKey, cardIndex: number, isCompact: boolean): Pose {
  const s = isCompact ? 0.62 : 1

  switch (formation) {
    case 'deck': {
      // Layered fanned deck arc centered in stage
      const offsets = [-2.2, -1.2, -0.35, 0.45, 1.3, 2.2]
      const k = offsets[cardIndex]
      return {
        x: Math.round(k * 56 * s),
        y: Math.round(Math.abs(k) * 14 * s - 8),
        rot: k * 6.5,
        scale: cardIndex === 2 || cardIndex === 3 ? 1.02 : 0.92 - Math.abs(k) * 0.03,
        z: 10 + (cardIndex === 2 ? 6 : cardIndex === 3 ? 5 : 4 - Math.round(Math.abs(k))),
        opacity: 1,
      }
    }
    case 'grid': {
      // Structured 3x2 editorial grid
      const col = (cardIndex % 3) - 1
      const row = cardIndex < 3 ? -0.55 : 0.55
      return {
        x: Math.round(col * 168 * s),
        y: Math.round(row * 164 * s),
        rot: 0,
        scale: isCompact ? 0.72 : 0.78,
        z: 10 + cardIndex,
        opacity: 1,
      }
    }
    case 'trail': {
      // Diagonal momentum trail from bottom-left to top-right
      const t = cardIndex - 2.5
      return {
        x: Math.round(t * 72 * s),
        y: Math.round(-t * 36 * s),
        rot: -5 + cardIndex * 1.4,
        scale: 0.76 + cardIndex * 0.055,
        z: 10 + cardIndex,
        opacity: 0.78 + cardIndex * 0.04,
      }
    }
    case 'ring': {
      // Circular orbital constellation
      const angle = (cardIndex / 6) * Math.PI * 2 - Math.PI / 2
      const rx = 165 * s
      const ry = 105 * s
      return {
        x: Math.round(Math.cos(angle) * rx),
        y: Math.round(Math.sin(angle) * ry),
        rot: (Math.cos(angle) * 10),
        scale: cardIndex === 0 || cardIndex === 3 ? 0.88 : 0.76,
        z: Math.round(15 + Math.sin(angle) * 5),
        opacity: 1,
      }
    }
    case 'roll': {
      // Horizontal angled filmstrip ribbon
      const t = cardIndex - 2.5
      return {
        x: Math.round(t * 92 * s),
        y: Math.round(t * 14 * s),
        rot: -3.5,
        scale: 0.84 - Math.abs(t) * 0.03,
        z: 15 - Math.round(Math.abs(t)),
        opacity: 1 - Math.abs(t) * 0.06,
      }
    }
    case 'field': {
      // Asymmetric layered editorial scatter
      const map: Pose[] = [
        { x: -168 * s, y: -62 * s, rot: -6, scale: 0.82, z: 11, opacity: 0.94 },
        { x: 18 * s, y: -74 * s, rot: 3, scale: 0.94, z: 14, opacity: 1 },
        { x: 174 * s, y: -24 * s, rot: 7, scale: 0.8, z: 12, opacity: 0.92 },
        { x: -112 * s, y: 74 * s, rot: 4, scale: 0.78, z: 10, opacity: 0.9 },
        { x: 68 * s, y: 78 * s, rot: -4, scale: 0.88, z: 13, opacity: 0.98 },
        { x: 0, y: 4 * s, rot: -1, scale: 1.0, z: 16, opacity: 1 },
      ]
      return map[cardIndex]
    }
  }
}

export default function SuperPowersSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const scrollFocusedId = useAuvaCardFocus()
  const [activeIdx, setActiveIdx] = useState(0)
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)
  const [isCompact, setIsCompact] = useState(false)
  const [reduce, setReduce] = useState(false)

  useWordReveal(sectionRef)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => {
      setIsCompact(mq.matches)
      setReduce(prefersReducedMotion())
    }
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Switch stage formation when the tour dispatches auva:focus for sp-brand / sp-web / sp-growth
  useEffect(() => {
    if (scrollFocusedId === 'sp-brand') queueMicrotask(() => setActiveIdx(0))
    else if (scrollFocusedId === 'sp-web') queueMicrotask(() => setActiveIdx(1))
    else if (scrollFocusedId === 'sp-growth') queueMicrotask(() => setActiveIdx(2))
  }, [scrollFocusedId])

  const activeCat = CATEGORIES[activeIdx]
  const rulerTicks = Array.from({ length: 25 })

  const handleSelect = (idx: number) => {
    setActiveIdx(idx)
  }

  return (
    <section
      id="super-powers"
      ref={sectionRef}
      className="relative border-t border-night/8 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(72px,10vw,136px)] text-night"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div data-auva-keepout data-tour-target="powers-title" className="max-w-[740px]">
            <WordReveal
              as="h2"
              ariaLabel="Different skills. One big picture."
              className="text-[clamp(42px,5.6vw,84px)] text-night"
              lines={[
                { segments: [{ text: 'Different skills.' }] },
                { segments: [{ text: 'One (big) picture.', className: 'text-violet' }] },
              ]}
            />
          </div>

          <p
            data-body-reveal
            data-auva-keepout
            className="max-w-[30ch] text-sm leading-[1.6] text-night/65 md:text-right md:text-base"
          >
            Select a discipline to shift the card stage and inspect how every capability locks
            together.
          </p>
        </div>

        {/* Premotio 2-Column Kinetic Stage + Tick Ruler & Interactive Category List */}
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.28fr_0.72fr] lg:gap-12">
          {/* LEFT: Kinetic Card Stage */}
          <div
            data-auva-keepout
            className="relative flex h-[430px] flex-col justify-between overflow-hidden rounded-[24px] border border-night/10 bg-[#f3f2f6] p-5 sm:h-[490px] lg:h-[540px]"
          >
            {/* Top stage hairline metadata */}
            <div className="relative z-30 flex items-center justify-between gap-4 border-b border-night/10 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/65 tabular-nums">
                {activeCat.index} &middot; {activeCat.formationName}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet tabular-nums">
                {scrollFocusedId?.startsWith('sp-') ? 'Live Focus' : 'Interactive'}
              </span>
            </div>

            {/* Morphing spatial card arena */}
            <div className="relative flex flex-1 items-center justify-center">
              {STAGE_CARDS.map((card, i) => {
                const pose = getCardPose(activeCat.id, i, isCompact)
                const isCardHovered = hoveredCard === i
                const isPrimary =
                  card.image === activeCat.accentImage || (activeIdx === 0 && i === 0)

                return (
                  <a
                    key={card.id}
                    href="#cta"
                    data-tour-target={
                      i === 0
                        ? 'powers-brand'
                        : i === 1
                          ? 'powers-web'
                          : i === 2
                            ? 'powers-growth'
                            : undefined
                    }
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToTarget('#cta', 1.3, 0)
                    }}
                    onMouseEnter={() => setHoveredCard(i)}
                    onMouseLeave={() => setHoveredCard(null)}
                    aria-label={`${card.caption} — ${activeCat.label}`}
                    style={{
                      zIndex: isCardHovered ? 40 : isPrimary ? pose.z + 8 : pose.z,
                      opacity: pose.opacity,
                      transform: reduce
                        ? `translate3d(${pose.x}px, ${pose.y}px, 0) scale(${pose.scale})`
                        : `translate3d(${pose.x}px, ${pose.y + (isCardHovered ? -10 : 0)}px, 0) rotate(${isCardHovered ? 0 : pose.rot}deg) scale(${isCardHovered ? pose.scale * 1.07 : pose.scale})`,
                      transition: reduce
                        ? 'none'
                        : 'transform 680ms cubic-bezier(0.16, 1, 0.3, 1), opacity 420ms ease',
                    }}
                    className={`group absolute block aspect-[4/5] w-[150px] overflow-hidden rounded-[18px] border bg-night auverta-card-shadow will-change-transform sm:w-[178px] md:w-[196px] ${
                      isPrimary
                        ? 'border-violet ring-1 ring-violet/35'
                        : 'border-night/15 hover:border-night/35'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${BASE}${card.image}`}
                      alt={card.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/85 via-night/15 to-transparent"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-2 border-t border-white/15 bg-night/55 px-3 py-2 text-white backdrop-blur-sm">
                      <span className="truncate text-xs font-medium">{card.caption}</span>
                      <span className="font-mono text-[10px] text-lime tabular-nums">
                        {card.tag}
                      </span>
                    </span>
                  </a>
                )
              })}
            </div>

            {/* Bottom frosted editorial brief strip */}
            <div className="relative z-30 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-night/10 bg-paper/90 px-4 py-3 backdrop-blur-md">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-night">{activeCat.headline}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-night/60">
                  {activeCat.deliverables}
                </p>
              </div>
              <a
                href="#cta"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#cta', 1.3, 0)
                }}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-night px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet"
              >
                <span>Start a brief</span>
                <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>

          {/* RIGHT: Premotio Tick Ruler + Clickable Typographic Category List */}
          <div data-auva-keepout className="flex items-stretch gap-5 sm:gap-7">
            {/* Precision vertical tick ruler */}
            <div
              aria-hidden="true"
              className="relative hidden w-5 shrink-0 flex-col justify-between py-4 sm:flex"
            >
              {rulerTicks.map((_, idx) => (
                <span
                  key={idx}
                  className={`block h-px bg-night/20 ${idx % 4 === 0 ? 'w-5 bg-night/45' : 'w-2.5'}`}
                />
              ))}
              {/* Active sliding violet marker */}
              <span
                className="absolute left-0 h-0.5 w-6 rounded-full bg-violet transition-[top] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  top: `${((activeIdx + 0.5) / CATEGORIES.length) * 100}%`,
                }}
              />
            </div>

            {/* Category selector buttons */}
            <ul className="flex flex-1 flex-col divide-y divide-night/10 border-y border-night/10">
              {CATEGORIES.map((cat, idx) => {
                const isActive = idx === activeIdx
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(idx)}
                      onMouseEnter={() => handleSelect(idx)}
                      aria-current={isActive ? 'true' : undefined}
                      className="group flex min-h-[60px] w-full items-center justify-between gap-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-violet"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`inline-block font-display text-xl transition-all duration-300 ${
                            isActive
                              ? 'translate-x-0 text-violet opacity-100'
                              : '-translate-x-2 text-night/30 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                          }`}
                        >
                          &rarr;
                        </span>
                        <span
                          className={`font-display text-[clamp(26px,3.1vw,42px)] font-extrabold leading-none tracking-[-0.04em] transition-colors duration-200 ${
                            isActive
                              ? 'text-night'
                              : 'text-night/35 group-hover:text-night/75'
                          }`}
                        >
                          {cat.label}
                        </span>
                      </span>

                      <span
                        className={`font-mono text-[11px] tabular-nums transition-colors ${
                          isActive ? 'text-violet font-semibold' : 'text-night/40'
                        }`}
                      >
                        {cat.index}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
