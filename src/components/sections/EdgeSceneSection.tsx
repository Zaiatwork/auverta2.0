'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, transform, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { prefersReducedMotion } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const HEADING = 'Why Auverta / One roof / Zero juggling / '
const STATEMENT =
  'One team, one system. We turn bold ideas into brands, sites and content that grow your business.'
const HIGHLIGHT = ['bold', 'ideas', 'brands', 'sites']

const SCENE_HEIGHT_VH = 270
const STATEMENT_TOP_VH = 52
const TEXT_TOP_VH = 44
const PK = 0.42
const FROM = 0.28
const SPAN = 0.42
const WORD_FADE = 0.5
const END = FROM + SPAN
const GROUP = 2

const along = (p: number, ys: [number, number, number]) => transform(p, [0, PK, 1], ys)

function Word({
  word,
  progress,
  range,
  accent = false,
}: {
  word: string
  progress: MotionValue<number>
  range: [number, number]
  accent?: boolean
}) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span
      style={{ opacity }}
      className={`mr-[0.24em] inline-block ${accent ? 'text-violet' : ''}`}
    >
      {word}
    </motion.span>
  )
}

export default function EdgeSceneSection() {
  const ref = useRef<HTMLElement>(null)
  const [reduce, setReduce] = useState(false)
  const dimsRef = useRef({ vh: 8, vw: 14, mobile: false })

  useEffect(() => {
    const updateDims = () => {
      dimsRef.current = {
        vh: window.innerHeight / 100,
        vw: window.innerWidth / 100,
        mobile: window.innerWidth < 768,
      }
    }
    queueMicrotask(() => {
      setReduce(prefersReducedMotion())
      updateDims()
    })
    window.addEventListener('resize', updateDims)
    return () => window.removeEventListener('resize', updateDims)
  }, [])

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  const p = useTransform(scrollYProgress, [0, 1], [0, END])
  const words = STATEMENT.split(' ')
  const groups = Math.ceil(words.length / GROUP)

  // Deep multi-plane parallax layers: background grid, marquee ribbon, 4 distinct photo planes, foreground statement
  const gridY = useTransform(scrollYProgress, [0, 1], ['0vh', '-18vh'])
  const headX = useTransform(p, [0, 0.58], ['10%', '-42%'])
  const headY = useTransform(p, (v) => along(v, [36 * dimsRef.current.vh, 0, -48 * dimsRef.current.vh]))

  const plane1Y = useTransform(p, (v) => {
    const { vh, vw, mobile } = dimsRef.current
    const h = (mobile ? 28 : 17.5) * 1.45 * vw
    return along(v, [68 * vh, (TEXT_TOP_VH - 7) * vh - h, -110 * vh])
  })
  const plane1Rot = useTransform(p, [0, 0.5, 1], [-4, -1.5, 2])

  const plane2Y = useTransform(p, (v) => {
    const { vh, mobile } = dimsRef.current
    return along(
      v,
      [92 * vh, ((mobile ? TEXT_TOP_VH : STATEMENT_TOP_VH) - 31) * vh, -108 * vh],
    )
  })
  const plane2Rot = useTransform(p, [0, 0.5, 1], [3, 0.5, -2.5])

  const plane3Y = useTransform(p, (v) => {
    const { vh, mobile } = dimsRef.current
    return along(v, [120 * vh, (STATEMENT_TOP_VH + (mobile ? 34 : 23)) * vh, -78 * vh])
  })
  const plane3Rot = useTransform(p, [0, 0.5, 1], [-2.5, 1, 3.5])

  const plane4Y = useTransform(p, (v) => {
    const { vh, mobile } = dimsRef.current
    return along(v, [138 * vh, (STATEMENT_TOP_VH + (mobile ? 44 : 28)) * vh, -64 * vh])
  })
  const plane4Rot = useTransform(p, [0, 0.5, 1], [4, 1.5, -2])

  const textY = useTransform(p, [0.08, 0.3], [`${100 - TEXT_TOP_VH + 6}vh`, '0vh'])

  const f1 = useTransform(p, [0.32, 0.42], [1, 0])
  const f2 = useTransform(p, [0.32, 0.42, 0.52, 0.62], [0, 1, 1, 0])
  const f3 = useTransform(p, [0.52, 0.62, 0.72, 0.82], [0, 1, 1, 0])
  const f4 = useTransform(p, [0.72, 0.82], [0, 1])

  if (reduce) {
    return (
      <section
        id="why-auverta"
        ref={ref}
        className="border-t border-night/8 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(80px,12vw,160px)] text-night"
      >
        <div className="mx-auto max-w-[1280px]">
          <h2 className="auverta-headline text-[clamp(44px,6vw,88px)] text-violet">
            Why Auverta
          </h2>
          <p
            data-tour-target="edge-statement"
            className="mt-8 max-w-[34ch] font-display text-2xl font-extrabold leading-[1.08] tracking-[-0.04em] text-night md:text-4xl"
          >
            {STATEMENT}
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { img: '/images/branding.webp', id: '01', label: 'Brand Architecture' },
              { img: '/images/articles/art-01.jpg', id: '02', label: 'Editorial Systems' },
              { img: '/images/workflow/framer-card.jpg', id: '03', label: 'Interactive Motion' },
              { img: '/images/super-power/ai-content.webp', id: '04', label: 'AI Content Engines' },
            ].map((card, i) => (
              <div key={card.id} data-tour-target={i === 0 ? 'edge-card-01' : undefined} className="flex flex-col">
                <div className="aspect-[3/4] overflow-hidden rounded-[20px] border border-night/10 auverta-card-shadow">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${BASE}${card.img}`}
                    alt={card.label}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-night/10 pt-2.5 text-night">
                  <span className="font-mono text-[11px] text-violet tabular-nums">{card.id}</span>
                  <span className="text-xs font-medium">{card.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      id="why-auverta"
      ref={ref}
      className="relative border-t border-night/8 bg-paper text-violet"
      style={{ height: `${100 + END * (SCENE_HEIGHT_VH - 100)}vh`, overflowX: 'clip' }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Layer 0: Subtle architectural depth coordinate lines moving slowly */}
        <motion.div
          aria-hidden="true"
          style={{ y: gridY }}
          className="pointer-events-none absolute inset-x-0 -top-20 -bottom-20 opacity-45"
        >
          <div className="mx-auto grid h-full max-w-[1280px] grid-cols-4 border-x border-night/5">
            <span className="border-r border-night/5" />
            <span className="border-r border-night/5" />
            <span className="border-r border-night/5" />
          </div>
        </motion.div>

        {/* Layer 1: Eyebrow + giant horizontal Hero-font marquee ribbon */}
        <motion.div
          style={{ y: headY }}
          className="absolute inset-x-0 top-0 z-0 px-[clamp(20px,5vw,72px)] pt-24 md:pt-28"
        >
          <div className="mx-auto max-w-[1280px]">
            <div data-auva-keepout className="overflow-hidden">
              <motion.h2
                style={{ x: headX }}
                className="auverta-headline w-max whitespace-nowrap text-[12vw] uppercase md:text-[8.2vw]"
              >
                {HEADING}
                {HEADING}
              </motion.h2>
            </div>
          </div>
        </motion.div>

        {/* Layer 2: Plane 1 — Fast upper-left 2:3 studio card */}
        <motion.div
          style={{ y: plane1Y, rotate: plane1Rot }}
          data-auva-keepout
          data-tour-target="edge-card-01"
          className="absolute left-[7vw] top-0 z-10 w-[29vw] overflow-hidden rounded-[20px] border border-night/12 bg-paper auverta-card-shadow will-change-transform md:left-[10vw] md:w-[17vw]"
        >
          <div className="relative aspect-[2/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/images/branding.webp`}
              alt="Brand Architecture visual"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between border-t border-white/15 bg-night/65 px-3.5 py-2.5 text-white backdrop-blur-md">
              <span className="truncate text-[11px] font-medium">Brand Architecture</span>
              <span className="font-mono text-[10px] text-lime tabular-nums">01</span>
            </div>
          </div>
        </motion.div>

        {/* Layer 3: Plane 2 — Tall 9:16 4-frame crossfading right pillar */}
        <motion.div
          style={{ y: plane2Y, rotate: plane2Rot }}
          data-auva-keepout
          className="absolute right-[7vw] top-0 z-10 w-[33vw] overflow-hidden rounded-[20px] border border-night/12 bg-night auverta-card-shadow will-change-transform md:right-[11vw] md:w-[21vw]"
        >
          <div className="relative aspect-[9/16]">
            <motion.div style={{ opacity: f1 }} className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE}/images/articles/art-01.jpg`}
                alt="Editorial craft preview"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <motion.div style={{ opacity: f2 }} className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE}/images/articles/art-02.jpg`}
                alt="Brand architecture preview"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <motion.div style={{ opacity: f3 }} className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE}/images/articles/art-03.jpg`}
                alt="Digital design preview"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <motion.div style={{ opacity: f4 }} className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE}/images/web-development.webp`}
                alt="Interactive web engineering preview"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-baseline justify-between border-t border-white/15 bg-night/65 px-3.5 py-2.5 text-white backdrop-blur-md">
              <span className="truncate text-xs font-medium">Editorial &amp; Web</span>
              <span className="font-mono text-[10px] text-lime tabular-nums">02</span>
            </div>
          </div>
        </motion.div>

        {/* Layer 4: Plane 3 — Counter-moving lower-left foreground card */}
        <motion.div
          style={{ y: plane3Y, rotate: plane3Rot }}
          data-auva-keepout
          className="absolute left-[14vw] top-0 z-10 w-[26vw] overflow-hidden rounded-[20px] border border-night/12 bg-night auverta-card-shadow will-change-transform md:left-[18vw] md:w-[16.5vw]"
        >
          <div className="relative aspect-[3/4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/images/workflow/framer-card.jpg`}
              alt="Interactive design workflow"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between border-t border-white/15 bg-night/65 px-3.5 py-2.5 text-white backdrop-blur-md">
              <span className="truncate text-[11px] font-medium">Motion Craft</span>
              <span className="font-mono text-[10px] text-lime tabular-nums">03</span>
            </div>
          </div>
        </motion.div>

        {/* Layer 5: Plane 4 — Accent lower-right depth plane (desktop) */}
        <motion.div
          style={{ y: plane4Y, rotate: plane4Rot }}
          data-auva-keepout
          className="absolute right-[24vw] top-0 z-10 hidden w-[14vw] overflow-hidden rounded-[18px] border border-violet/30 bg-night auverta-card-shadow will-change-transform md:block"
        >
          <div className="relative aspect-square">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/images/super-power/ai-content.webp`}
              alt="AI visual pipeline"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between border-t border-white/15 bg-night/70 px-3 py-2 text-white backdrop-blur-md">
              <span className="truncate text-[10px] font-medium">Content Lab</span>
              <span className="font-mono text-[10px] text-lime tabular-nums">04</span>
            </div>
          </div>
        </motion.div>

        {/* Foreground: Scroll-illuminated statement in Hero font */}
        <div
          className="pointer-events-none absolute inset-x-0 z-20 px-[clamp(20px,5vw,72px)]"
          style={{ top: `${TEXT_TOP_VH}vh` }}
        >
          <motion.p
            style={{ y: textY }}
            data-auva-keepout
            data-tour-target="edge-statement"
            className="mx-auto max-w-[960px] font-display text-[clamp(30px,4.4vw,62px)] font-extrabold leading-[1.02] tracking-[-0.04em] text-night drop-shadow-[0_2px_14px_rgba(250,249,252,0.85)]"
          >
            {words.map((w, i) => {
              const g = Math.floor(i / GROUP)
              const start = FROM + (g / groups) * SPAN
              const end = start + (SPAN / groups) * WORD_FADE
              return (
                <Word
                  key={i}
                  word={w}
                  progress={p}
                  accent={HIGHLIGHT.includes(w.toLowerCase().replace(/[^a-z]/g, ''))}
                  range={[start, end]}
                />
              )
            })}
          </motion.p>
        </div>
      </div>
    </section>
  )
}
