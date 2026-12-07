'use client'

import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { PhotoCard } from '@/src/components/cards/PhotoCard'
import { prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

type FlowItem = {
  step: string
  title: string
  meta: string
  img: string
}

const ITEMS: FlowItem[] = [
  {
    step: '01',
    title: 'Discovery',
    meta: 'Brief & Audit',
    img: '/images/flow/discovery.webp',
  },
  {
    step: '02',
    title: 'Strategy',
    meta: 'Positioning',
    img: '/images/flow/strategy.webp',
  },
  {
    step: '03',
    title: 'Build',
    meta: 'Brand & Web',
    img: '/images/flow/build.webp',
  },
  {
    step: '04',
    title: 'Launch',
    meta: 'Polish & Ship',
    img: '/images/flow/launch.webp',
  },
  {
    step: '05',
    title: 'Grow',
    meta: 'Content & Scale',
    img: '/images/flow/grow.webp',
  },
]

const DESKTOP = { R: 680, dTheta: 56, dY: 205, perspective: 1350 }
const COMPACT = { R: 450, dTheta: 60, dY: 170, perspective: 950 }
type Geo = typeof DESKTOP

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

function HelixCard({
  item,
  i,
  active,
  geo,
  nextHref,
}: {
  item: FlowItem
  i: number
  active: MotionValue<number>
  geo: Geo
  nextHref: string
}) {
  const dim = useTransform(active, (a) => {
    const d = Math.abs(i - a)
    if (d < 0.45) return 0
    if (d < 1.5) return (d - 0.45) * 0.6
    return Math.min(0.88, 0.63 + (d - 1.5) * 0.14)
  })
  const scale = useTransform(active, (a) => {
    const d = Math.abs(i - a)
    return Math.max(0.86, 1.05 - Math.min(d, 1.6) * 0.11)
  })
  const pointerEvents = useTransform(dim, (o) => (o < 0.4 ? 'auto' : 'none')) as MotionValue<
    'auto' | 'none'
  >

  return (
    <div
      className="pointer-events-none absolute inset-0 grid place-items-center"
      style={{
        transform: `translateY(${i * geo.dY}px) rotateY(${i * geo.dTheta}deg) translateZ(${geo.R}px)`,
      }}
    >
      <motion.a
        href={nextHref}
        onClick={(e) => {
          e.preventDefault()
          scrollToTarget(nextHref, 1.2, -24)
        }}
        style={{ pointerEvents, scale }}
        className="group pointer-events-auto block w-[68vw] max-w-[360px] rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet md:w-[34vw] md:max-w-[540px]"
      >
        <span className="relative block overflow-hidden rounded-[22px] border border-night/12 bg-paper auverta-card-shadow">
          <span className="relative block aspect-[4/5] overflow-hidden bg-night md:aspect-[16/10]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}${item.img}`}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/50 via-transparent to-transparent"
            />
          </span>

          {/* Bottom caption matching Hero Bricolage font */}
          <span className="flex items-baseline justify-between gap-4 border-t border-night/10 bg-paper/95 px-5 py-3.5 text-night">
            <span className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-semibold text-violet tabular-nums">
                {item.step}
              </span>
              <span className="font-display text-xl font-extrabold tracking-[-0.04em] text-night md:text-2xl">
                {item.title}
              </span>
            </span>
            <span className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] text-night/60 sm:inline">
              {item.meta} &rarr;
            </span>
          </span>

          <motion.span
            aria-hidden="true"
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 z-10 bg-paper"
          />
        </span>
      </motion.a>
    </div>
  )
}

// nextHref: the section after Flow on this page (cards scroll there)
export default function FlowTunnelSection({ nextHref = '#faq' }: { nextHref?: string }) {
  const ref = useRef<HTMLElement>(null)
  const [reduce, setReduce] = useState(false)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const sync = () => setCompact(mq.matches)
    queueMicrotask(() => {
      setReduce(prefersReducedMotion())
      sync()
    })
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const geo: Geo = compact ? COMPACT : DESKTOP
  const geoRef = useRef(geo)
  // eslint-disable-next-line react-hooks/refs -- read inside Framer Motion transform outside render
  geoRef.current = geo
  const last = ITEMS.length - 1

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const raw = useTransform(scrollYProgress, [0.04, 0.96], [0, last])
  const active = useSpring(raw, { stiffness: 135, damping: 26, mass: 0.4 })
  const scene = useTransform(
    active,
    (a) =>
      `translateZ(${-geoRef.current.R}px) translateY(${-a * geoRef.current.dY}px) rotateY(${-a * geoRef.current.dTheta}deg)`,
  )

  // Shift "Our (Flow)" header up and cleanly out of frame once cylinder scroll begins
  const headerY = useTransform(scrollYProgress, [0, 0.14], ['0vh', '-22vh'])
  const headerOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])


  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const tiltY = useSpring(useTransform(mx, [-1, 1], [-3.5, 3.5]), { stiffness: 80, damping: 20 })
  const tiltX = useSpring(useTransform(my, [-1, 1], [2.5, -2.5]), { stiffness: 80, damping: 20 })

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    mx.set((e.clientX / window.innerWidth) * 2 - 1)
    my.set((e.clientY / window.innerHeight) * 2 - 1)
  }

  if (reduce) {
    return (
      <section
        id="flow"
        ref={ref}
        className="border-t border-night/8 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night"
      >
        <div className="mx-auto max-w-[1280px]">
          <h2 className="auverta-headline text-[clamp(44px,6vw,88px)] text-night">
            Our <span className="text-violet">(Flow)</span>
          </h2>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ITEMS.map((it) => (
              <li key={it.title}>
                <PhotoCard
                  imageUrl={it.img}
                  alt={it.title}
                  indexLabel={it.step}
                  title={it.title}
                  meta={it.meta}
                  aspectClass="aspect-[3/2]"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  return (
    <section
      id="flow"
      ref={ref}
      className="relative border-t border-night/8 bg-paper text-night"
      style={{ height: `${(ITEMS.length + 0.1) * 60}vh`, overflowX: 'clip' }}
    >
      <div
        data-tour-target="flow-stage"
        className="sticky top-0 h-screen overflow-hidden"
        style={{ perspective: geo.perspective }}
        onPointerMove={onMove}
      >
        {/* Header shifts smoothly upward out of the viewport as scroll engages the 3D cylinder */}
        <motion.div
          style={{ y: headerY, opacity: headerOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[clamp(20px,5vw,72px)] pt-16 md:pt-20 will-change-transform"
        >
          <div className="mx-auto max-w-[1280px]">
            <h2 className="auverta-headline text-[clamp(42px,5.8vw,86px)] text-night">
              Our <span className="text-violet">(Flow)</span>
            </h2>
          </div>
        </motion.div>

        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}
        >
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={{ transform: scene, transformStyle: 'preserve-3d' }}
          >
            {ITEMS.map((item, i) => (
              <HelixCard key={item.title} item={item} i={i} active={active} geo={geo} nextHref={nextHref} />
            ))}
          </motion.div>
        </motion.div>

        {/* Soft edge vignette */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_44%,var(--paper)_100%)]" />
      </div>
    </section>
  )
}
