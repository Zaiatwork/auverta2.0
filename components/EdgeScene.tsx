'use client'

import { useEffect, useRef } from 'react'
import { motion, transform, useScroll, useTransform, type MotionValue } from 'framer-motion'
// hydration-safe: server and first client render both say "no reduced motion", then it updates
import { useReducedMotion } from '@/lib/motion'
import PhotoSlot from './PhotoSlot'
import SectionHeading, { EYEBROW_CLASS } from './ui/SectionHeading'
import { EYEBROW } from '@/content/sections'

const HEADING = 'Why Auverta / One roof / Zero juggling / ' // DRAFT copy
const STATEMENT =
  'One team, one system. We turn bold ideas into brands, sites and content that grow your business.' // DRAFT copy

function Word({ word, progress, range, accent = false }: {
  word: string; progress: MotionValue<number>; range: [number, number]; accent?: boolean
}) {
  const opacity = useTransform(progress, range, [0.2, 1])
  return (
    // each word is its own inline-block, so the word space is a margin in em (scales with the text)
    <motion.span style={{ opacity }} className={`mr-[0.25em] inline-block ${accent ? 'text-violet' : ''}`}>
      {word}
    </motion.span>
  )
}

// Scene length. Raise it for a slower scene, lower it to cut dead scroll.
const SCENE_HEIGHT_VH = 243 // section = 100 + END * (this - 100) = ~200vh
const STATEMENT_TOP_VH = 54 // T: anchor the photo positions are measured from (reference image measures ~54)
const TEXT_TOP_VH = 46 // where the statement paragraph itself rests, vh from the top (lower number = higher up); photos stay at T
const PK = 0.4 // key moment of the scene (progress 0..1): all anchors below are measured here
// Statement words light up one after another between FROM and FROM + SPAN (scene progress).
const FROM = 0.3
const SPAN = 0.4
// 1 = each word fades over its whole slot (smooth), 0.2 = almost an instant switch per word
const WORD_FADE = 0.50
const END = FROM + SPAN // scene progress at which the last word is lit and the section ends
const GROUP = 2 // words that light up together (1 = one by one)
const HIGHLIGHT = ['bold', 'ideas'] // words in violet, lowercase, no punctuation ([] = off)

// shortcut: read on scroll only, so a window resize applies at the next scroll event; fix if resize-while-pinned matters
// Until mounted these return the server values, so the first client render matches the server HTML (no hydration mismatch).
let mounted = false
const vh = () => (mounted ? window.innerHeight / 100 : 8)
const vw = () => (mounted ? window.innerWidth / 100 : 14)
const isMobile = () => mounted && window.innerWidth < 768
const along = (p: number, ys: [number, number, number]) => transform(p, [0, PK, 1], ys)

export default function EdgeScene() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => { mounted = true }, [])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // The scene ends the moment the last word is lit: scroll 0..1 maps to progress 0..END, so every map below keeps its speed
  const p = useTransform(scrollYProgress, [0, 1], [0, END])
  const words = STATEMENT.split(' ')
  const groups = Math.ceil(words.length / GROUP)

  // heading: slides left and leaves through the top
  const headX = useTransform(p, [0, 0.55], ['8%', '-38%'])
  // anchor-based positions (px, top edges): start, value at PK, end
  const T = STATEMENT_TOP_VH
  // heading rests at its own top-0 position at PK (reference: letters end ~24vh), independent of T
  const headY = useTransform(p, (v) => along(v, [40 * vh(), 0, -45 * vh()]))
  const cakeY = useTransform(p, (v) => {
    const h = (isMobile() ? 28 : 17.9) * 1.5 * vw() // 2:3 photo height
    return along(v, [60 * vh(), (TEXT_TOP_VH - 6.5) * vh() - h, -100 * vh()])
  })
  const frameY = useTransform(p, (v) => along(v, [80 * vh(), ((isMobile() ? TEXT_TOP_VH : T) - 29.5) * vh(), -100 * vh()]))
  // on phones the statement wraps to 6 lines, so the bottom photo sits lower to stay clear of the text
  const coneY = useTransform(p, (v) => along(v, [110 * vh(), (T + (isMobile() ? 34 : 24)) * vh(), -70 * vh()]))
  // statement enters from the bottom early, then rests at T while its words fill in
  const textY = useTransform(p, [0.1, 0.3], [`${100 - TEXT_TOP_VH + 5}vh`, '0vh'])
  // right photo changes frame after the key moment
  const f1 = useTransform(p, [0.35, 0.45], [1, 0])
  const f2 = useTransform(p, [0.35, 0.45, 0.55, 0.65], [0, 1, 1, 0])
  const f3 = useTransform(p, [0.55, 0.65, 0.75, 0.85], [0, 1, 1, 0])
  const f4 = useTransform(p, [0.75, 0.85], [0, 1])

  if (reduce) {
    return (
      <section ref={ref} className="bg-white px-layout py-section text-night">
        <div className="mx-auto max-w-content">
          <SectionHeading eyebrow={EYEBROW.edge} title="Why Auverta" />
          <p className="mt-s6 text-statement font-medium">{STATEMENT}</p>
        </div>
      </section>
    )
  }

  return (
    // overflow-x: clip does not break sticky; the stage itself is NOT clipped
    <section ref={ref} className="relative bg-white text-violet" style={{ height: `${100 + END * (SCENE_HEIGHT_VH - 100)}vh`, overflowX: 'clip' }}>
      <div className="sticky top-0 h-screen">
        {/* eyebrow + heading in the content column; the heading is clipped to its own window only */}
        <motion.div style={{ y: headY }} className="absolute inset-x-0 top-0 z-0 px-layout">
          <div className="mx-auto max-w-content">
          <p className={EYEBROW_CLASS}>{EYEBROW.edge}</p>
          <div className="overflow-hidden">
            <motion.h2
              style={{ x: headX }}
              // marquee size is art direction (oversized on purpose, scrolls sideways), not a type-scale step
              className="w-max whitespace-nowrap font-headline text-[14vw] uppercase leading-[1.05] tracking-display md:text-[9.4vw]"
            >
              {HEADING}{HEADING}
            </motion.h2>
          </div>
          </div>
        </motion.div>

        {/* photo positions and widths below are art direction measured from the reference layout */}
        <motion.div style={{ y: cakeY }} className="absolute left-[15.8vw] top-0 z-10 w-[28vw] md:w-[17.9vw]">
          <PhotoSlot className="aspect-[2/3]" label="portrait 2:3" tone="from-pink to-violet" />
        </motion.div>

        <motion.div style={{ y: frameY }} className="absolute right-[15.8vw] top-0 z-10 w-[34vw] md:w-[23.8vw]">
          <div className="relative aspect-[9/16]">
            <motion.div style={{ opacity: f1 }} className="absolute inset-0"><PhotoSlot className="h-full" label="frame A 9:16" tone="from-violet to-night" /></motion.div>
            <motion.div style={{ opacity: f2 }} className="absolute inset-0"><PhotoSlot className="h-full" label="frame B 9:16" tone="from-violet to-pink" /></motion.div>
            <motion.div style={{ opacity: f3 }} className="absolute inset-0"><PhotoSlot className="h-full" label="frame C 9:16" tone="from-pink to-night" /></motion.div>
            <motion.div style={{ opacity: f4 }} className="absolute inset-0"><PhotoSlot className="h-full" label="frame D 9:16" tone="from-night to-violet" /></motion.div>
          </div>
        </motion.div>

        <motion.div style={{ y: coneY }} className="absolute left-[17vw] top-0 z-10 w-[26vw] md:w-[17.9vw]">
          <PhotoSlot className="aspect-[3/4]" label="portrait 3:4" tone="from-night to-violet" />
        </motion.div>

        <div className="absolute inset-x-0 z-20 px-layout" style={{ top: `${TEXT_TOP_VH}vh` }}>
        <motion.p
          style={{ y: textY }}
          className="mx-auto max-w-content text-statement font-medium text-night"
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
