'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  motion, useMotionValue, useScroll, useSpring, useTransform,
  type MotionValue,
} from 'framer-motion'
import { useReducedMotion } from '@/lib/motion' // hydration-safe, see lib/motion.ts
import SectionHeading from '@/components/ui/SectionHeading'
import { EYEBROW } from '@/content/sections'

type Item = { title: string; href: string; img?: string; tone: string }

// Flow steps. Links are DRAFT (all point to /method/).
const ITEMS: Item[] = [
  { title: '1. Discovery', href: '/method/', img: '/images/flow/discovery.webp', tone: 'bg-gradient-to-br from-violet to-night' },
  { title: '2. Strategy', href: '/method/', img: '/images/flow/strategy.webp', tone: 'bg-gradient-to-br from-pink to-violet' },
  { title: '3. Build', href: '/method/', img: '/images/flow/build.webp', tone: 'bg-gradient-to-br from-night to-violet' },
  { title: '4. Launch', href: '/method/', img: '/images/flow/launch.webp', tone: 'bg-gradient-to-br from-violet to-pink' },
  { title: '5. Grow', href: '/method/', img: '/images/flow/grow.webp', tone: 'bg-gradient-to-br from-night to-pink' },
]

// Tuning knobs
// R: helix radius (px). dTheta: turn per card (deg). dY: drop per card (px).
const DESKTOP = { R: 640, dTheta: 58, dY: 190, perspective: 1200 }
const COMPACT = { R: 460, dTheta: 62, dY: 170, perspective: 900 }
type Geo = typeof DESKTOP
const TUNNEL_VH = 350 // section height: 5 cards in ~2.5 screens of scroll

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const MotionLink = motion.create(Link)

function useCompact() {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(max-width: 767px)')
    const f = () => setCompact(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return compact
}

function Card({ item, i, active, geo }: { item: Item; i: number; active: MotionValue<number>; geo: Geo }) {
  // Cards far from the active one are darkened, not transparent, so nothing shows through a front card
  const dim = useTransform(active, (a) => {
    const d = Math.abs(i - a)
    if (d < 0.5) return 0
    if (d < 1.5) return (d - 0.5) * 0.6
    return Math.min(0.9, 0.6 + (d - 1.5) * 0.15)
  })
  const pointerEvents = useTransform(dim, (o) => (o < 0.4 ? 'auto' : 'none')) as MotionValue<'auto' | 'none'>

  return (
    // The slot is full size, so its transform-origin is the helix axis.
    // Back faces stay visible on purpose (mirrored text on far cards).
    <div
      className="pointer-events-none absolute inset-0 grid place-items-center"
      style={{ transform: `translateY(${i * geo.dY}px) rotateY(${i * geo.dTheta}deg) translateZ(${geo.R}px)` }}
    >
      <MotionLink
        href={item.href}
        aria-label={item.title}
        style={{ pointerEvents }}
        // card width is tied to the helix radius R above (art direction), so it stays a vw/px pair
        className="group pointer-events-auto block w-[62vw] max-w-[380px] rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime md:w-[32vw] md:max-w-[600px]"
      >
        <span className={`relative block aspect-[4/5] overflow-hidden rounded-card md:aspect-[3/2] ${item.tone}`}>
          {item.img ? (
            // eslint-disable-next-line @next/next/no-img-element -- optional card art, no image set yet
            <img
              src={`${BASE}${item.img}`} alt="" width={600} height={400} loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-(--duration-slow) group-hover:scale-105"
            />
          ) : (
            <span className="absolute inset-3 rounded-tile border border-dashed border-white/40">
              <span className="absolute bottom-3 left-0 right-0 text-center text-nav font-medium text-white/60">
                Placeholder · image 3:2
              </span>
            </span>
          )}
          <span className="absolute inset-0 grid place-items-center bg-black/20 p-4 text-center font-headline text-feature uppercase tracking-wide text-white transition-colors group-hover:bg-black/5">
            {item.title}
          </span>
          <motion.span aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-10 bg-white" />
        </span>
      </MotionLink>
    </div>
  )
}

export default function ServicesTunnel({
  title = 'Our Flow',
  id = 'flow',
}: { title?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const compact = useCompact()
  const geo: Geo = compact ? COMPACT : DESKTOP
  const geoRef = useRef(geo)
  // eslint-disable-next-line react-hooks/refs -- read inside the transform below, which runs outside render
  geoRef.current = geo
  const last = ITEMS.length - 1

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // small hold at the start and the end
  const raw = useTransform(scrollYProgress, [0.06, 0.94], [0, last])
  const active = useSpring(raw, { stiffness: 140, damping: 28, mass: 0.4 })
  // camera: pull back by R, move down along the helix, rotate around the axis
  const scene = useTransform(
    active,
    (a) => `translateZ(${-geoRef.current.R}px) translateY(${-a * geoRef.current.dY}px) rotateY(${-a * geoRef.current.dTheta}deg)`,
  )

  // slight mouse tilt (mouse only)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const tiltY = useSpring(useTransform(mx, [-1, 1], [-3, 3]), { stiffness: 80, damping: 20 })
  const tiltX = useSpring(useTransform(my, [-1, 1], [2, -2]), { stiffness: 80, damping: 20 })
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    mx.set((e.clientX / window.innerWidth) * 2 - 1)
    my.set((e.clientY / window.innerHeight) * 2 - 1)
  }

  const links = (
    <nav aria-label="Our flow" className="sr-only focus-within:not-sr-only focus-within:bg-night focus-within:px-layout focus-within:py-s3 focus-within:text-white">
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
        {ITEMS.map((it) => (
          <li key={it.title}><Link href={it.href} className="underline-offset-4 hover:text-white hover:underline">{it.title}</Link></li>
        ))}
      </ul>
    </nav>
  )

  if (reduce) {
    return (
      <>
        <section id={id} ref={ref} className="bg-white px-layout py-section text-night">
          <div className="mx-auto max-w-content">
            <SectionHeading eyebrow={EYEBROW.flow} title={title} />
            <ul className="mt-s6 grid gap-s2 sm:grid-cols-2 lg:grid-cols-3">
              {ITEMS.map((it) => (
                <li key={it.title}>
                  <Link href={it.href} className={`block rounded-card p-s4 font-headline text-feature uppercase text-white ${it.tone}`}>{it.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        {links}
      </>
    )
  }

  return (
    <>
      <section
        id={id}
        ref={ref}
        className="relative bg-white text-night"
        style={{ height: `${TUNNEL_VH}vh` }}
      >
        <div className="sticky top-0 h-screen overflow-hidden" style={{ perspective: geo.perspective }} onPointerMove={onMove}>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-layout pt-section">
            <SectionHeading eyebrow={EYEBROW.flow} title={title} className="mx-auto max-w-content" />
          </div>
          {/* wrappers are pointer-events-none so they never swallow clicks meant for the cards */}
          <motion.div className="pointer-events-none absolute inset-0" style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }}>
            <motion.div className="pointer-events-none absolute inset-0" style={{ transform: scene, transformStyle: 'preserve-3d' }}>
              {ITEMS.map((item, i) => (
                <Card key={item.title} item={item} i={i} active={active} geo={geo} />
              ))}
            </motion.div>
          </motion.div>
          {/* edge vignette so cards fade into the section background */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_35%,white_100%)]" />
          <p className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 text-nav font-medium text-night/60">
            Scroll · click a card
          </p>
        </div>
      </section>
      {links}
    </>
  )
}
