'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ContactSheet, {
  type ContactSheetHandle,
  type ContactSheetItem,
} from '@/src/components/ContactSheet/ContactSheet'
import Link from 'next/link'
import ScrollPortal from '@/src/components/ScrollPortal/ScrollPortal'
import type {
  ScrollPortalHandle,
  ScrollPortalScene,
} from '@/src/components/ScrollPortal/types'
import { ensureGsap, getLenis, gsap, prefersReducedMotion, ScrollTrigger } from '@/src/lib/motion'
import DebugOverlay, {
  type DebugOverlayHandle,
  type JourneyPhase,
  type TimelinePhaseKey,
  type TimelinePhaseMarker,
} from './DebugOverlay'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const velocityGain = 18
export const maxSpeedMultiplier = 14
/** seconds the fly-out keeps its scroll speed before gliding back */
export const boostHold = 0.28

export const JOURNEY = {
  intro: 0.2,
  stream: 1.4, // screens of fly-out rush before the service cards (was 0.6)
  crossover: 1.0,
  crossoverMobile: 0.9,
  portalScrollLength: 0.9, // screens of scroll per service card (was 2.75: the section alone ran ~15 screens)
  outro: 0.55,
  sheetBoostScale: 0.78,
  sheetBoostCrossover: 4.6,
  sheetEndScale: 3.0,
  scrub: 0.65,
} as const

interface SuperPowerSpec {
  id: string
  indexLabel: string
  title: string
  subtitle: string
  body: string
  image: string
  accent: string
  href: string
  cta: string
}

const SUPER_POWERS: SuperPowerSpec[] = [
  {
    id: 'branding-identity',
    indexLabel: '01 / 05',
    title: 'Branding & Identity',
    subtitle: 'Your brand’s face, voice and vibe.',
    body: 'We figure out who you really are, then give you a look and a personality nobody can mistake for anyone else. Logo, colours, fonts, the whole outfit.',
    image: `${BASE}/images/super-power/card-creative.webp`,
    accent: '#5a1cff',
    href: '/services/branding-identity',
    cta: 'Meet your brand',
  },
  {
    id: 'web-design-development',
    indexLabel: '02 / 05',
    title: 'Web Design & Development',
    subtitle: 'A website that looks great and works like a dream.',
    body: 'Fast, friendly and built to turn curious visitors into happy customers. No clunky bits. No waiting around.',
    image: `${BASE}/images/super-power/card-web.webp`,
    accent: '#ff3fa4',
    href: '/services/web-design-development',
    cta: 'See the websites',
  },
  {
    id: 'ai-content',
    indexLabel: '03 / 05',
    title: 'AI Content Creation',
    subtitle: 'Eye-catching pictures and videos, minus the photo shoot.',
    body: 'We use clever AI tools and a lot of human taste to make images and little movies that make your campaigns pop.',
    image: `${BASE}/images/super-power/card-ai-content.webp`,
    accent: '#baff00',
    href: '/services/ai-content',
    cta: 'Watch the magic',
  },
  {
    id: 'digital-marketing',
    indexLabel: '04 / 05',
    title: 'Digital Marketing',
    subtitle: 'Get your brand in front of the right people.',
    body: 'Ads, posts and launch plans that get the right crowd talking about you, and clicking on you.',
    image: `${BASE}/images/super-power/card-digital-marketing.webp`,
    accent: '#facce5',
    href: '/services/digital-marketing',
    cta: 'Get noticed',
  },
  {
    id: 'seo',
    indexLabel: '05 / 05',
    title: 'SEO',
    subtitle: 'Be the first thing people find.',
    body: 'When someone searches for what you do, we help your website show up at the top of Google. We tidy the behind-the-scenes bits so it keeps working while you sleep.',
    image: `${BASE}/images/super-power/card-seo.webp`,
    accent: '#130d2a',
    href: '/services/seo',
    cta: 'Climb the list',
  },
]

const CONTACT_ITEMS: ContactSheetItem[] = [
  {
    src: `${BASE}/images/sheet/01.webp`,
    alt: 'Studio founder portrait study in monochrome lighting',
    title: 'Portrait 01',
    subtitle: 'Identity & Direction',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/11.webp`,
    alt: 'Warm amber silhouette figure behind fluted studio glass',
    title: 'Atmosphere',
    subtitle: 'Editorial Art Direction',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/05.webp`,
    alt: 'Obsidian chrome infinity sculpture with lime glow',
    title: 'Brand Form',
    subtitle: 'Visual Systems',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/02.webp`,
    alt: 'Natural light founder portrait against stone studio backdrop',
    title: 'Portrait 02',
    subtitle: 'Human Story',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/14.webp`,
    alt: 'Warm golden-hour editorial fashion portrait',
    title: 'Editorial',
    subtitle: 'AI Content Studio',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/10.webp`,
    alt: 'Monochrome architectural steps monolith study',
    title: 'Structure',
    subtitle: 'Growth Architecture',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/03.webp`,
    alt: 'Studio portrait against neutral slate backdrop',
    title: 'Portrait 03',
    subtitle: 'DeepTech Leadership',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/07.webp`,
    alt: 'Dark metallic studio archive folder sculpture',
    title: 'Systems',
    subtitle: 'Launch Choreography',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/12.webp`,
    alt: 'Warm orange light silhouette frame',
    title: 'Motion 02',
    subtitle: 'Creative Campaign',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/04.webp`,
    alt: 'High-contrast monochrome studio portrait',
    title: 'Portrait 04',
    subtitle: 'Silver Gelatin Print',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/09.webp`,
    alt: 'Minimalist workspace desk overlooking twilight horizon',
    title: 'Digital Home',
    subtitle: 'Web Engineering',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/16.webp`,
    alt: 'High-contrast monochrome wildlife & timepiece macro study',
    title: 'Luxury Frame',
    subtitle: 'Synthetic Production',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/08.webp`,
    alt: 'Sculpted amethyst and lime monolith emblem',
    title: 'Sculpture',
    subtitle: 'Brand Identity',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/06.webp`,
    alt: 'Illuminated aerospace launch structure at night',
    title: 'Hard Tech',
    subtitle: 'Frontier Narrative',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/15.webp`,
    alt: 'Refractive metallic torus over volcanic dark stone',
    title: 'Craft',
    subtitle: 'Flagship Web',
    href: '#super-powers',
  },
  {
    src: `${BASE}/images/sheet/13.webp`,
    alt: 'Diffused amber studio profile frame',
    title: 'Motion 03',
    subtitle: 'Signal & Reach',
    href: '#super-powers',
  },
]

function easePower2InOut(t: number): number {
  const x = Math.max(0, Math.min(1, t))
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export default function PowersJourney() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const sheetWrapRef = useRef<HTMLDivElement>(null)
  const centerTextRef = useRef<HTMLDivElement>(null)
  const dotsRef = useRef<HTMLElement>(null)
  const scrollCueRef = useRef<HTMLDivElement>(null)
  const boomRingsRef = useRef<HTMLDivElement>(null)
  const portfolioBridgeRef = useRef<HTMLDivElement>(null)

  const portalRef = useRef<ScrollPortalHandle>(null)
  const sheetRef = useRef<ContactSheetHandle>(null)
  const debugRef = useRef<DebugOverlayHandle>(null)
  const markerRailRef = useRef<HTMLDivElement>(null)
  const playheadRef = useRef<HTMLSpanElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const stRef = useRef<ScrollTrigger | null>(null)

  const [isCompact, setIsCompact] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [viewportHeight, setViewportHeight] = useState(900)
  const [showDebug, setShowDebug] = useState(false)

  const [onScreen, setOnScreen] = useState(false)
  const [pastPortalCutoff, setPastPortalCutoff] = useState(false)
  const [dotsInteractive, setDotsInteractive] = useState(false)
  const [activeSceneIdx, setActiveSceneIdx] = useState(0)

  const pastCutoffRef = useRef(false)
  const dotsIntRef = useRef(false)
  const activeSceneIdxRef = useRef(0)
  const loggingEnabledRef = useRef(false)
  const lastLoggedPhaseRef = useRef<JourneyPhase | null>(null)

  const reducedCardsRef = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const mqCompact = window.matchMedia('(max-width: 767px)')
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hasDebugParam = new URLSearchParams(window.location.search).get('debug') === '1'

    const sync = () => {
      setIsCompact(mqCompact.matches)
      setReduceMotion(mqReduced.matches || prefersReducedMotion())
      setViewportHeight(window.innerHeight)
    }
    queueMicrotask(() => {
      sync()
      if (hasDebugParam) {
        setShowDebug(true)
        loggingEnabledRef.current = true
      }
    })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === 'd') {
        const tag = (e.target as HTMLElement | null)?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        setShowDebug((prev) => !prev)
      }
    }

    mqCompact.addEventListener('change', sync)
    mqReduced.addEventListener('change', sync)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      mqCompact.removeEventListener('change', sync)
      mqReduced.removeEventListener('change', sync)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // Pause Contact Sheet when section is offscreen
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const io = new IntersectionObserver(
      (entries) => {
        setOnScreen(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.01 },
    )
    io.observe(section)
    return () => io.disconnect()
  }, [])

  const scenes: ScrollPortalScene[] = useMemo(
    () =>
      SUPER_POWERS.map((sp) => {
        const isLightTint = sp.accent === '#baff00' || sp.accent === '#facce5'
        const borderTint = isLightTint ? 'rgba(19, 13, 42, 0.18)' : `${sp.accent}40`

        return {
          id: sp.id,
          label: sp.title,
          accent: borderTint,
          radius: 14,
          // Artwork fills the card; wide banners crop from the sides and keep their centred subject
          background: `var(--night) url("${sp.image}") center / cover no-repeat`,
          content: (
            // Night fade top and bottom keeps the white text readable on light and dark artwork
            <div className="relative flex h-full w-full flex-col justify-between bg-[linear-gradient(to_bottom,rgba(19,13,42,0.45)_0%,transparent_28%,transparent_45%,rgba(19,13,42,0.85)_100%)] p-5 md:p-9">
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.16em] text-paper/80 tabular-nums">
                  <span className="shrink-0 whitespace-nowrap">{sp.indexLabel}</span>
                  <span
                    aria-hidden="true"
                    className="opacity-0 transition-opacity duration-300 group-data-[portal-active=true]:opacity-100"
                  >
                    &middot;
                  </span>
                  <span className="opacity-0 transition-opacity duration-300 group-data-[portal-active=true]:opacity-100">
                    Super Power
                  </span>
                </div>
              </div>

              {/* Bottom row: nested frame title always visible at bottom-left like reference tunnel; subtitle & CTA reveal on active frame */}
              <div className="relative z-10 flex flex-col items-start justify-between gap-3 md:flex-row md:items-end md:gap-4">
                <div className="max-w-[520px]">
                  <h3 className="font-display text-[clamp(22px,3.4vw,48px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-paper">
                    {sp.title}
                  </h3>
                  <p className="mt-1.5 max-w-[44ch] text-xs leading-relaxed text-paper/85 opacity-0 transition-opacity duration-300 group-data-[portal-active=true]:opacity-100 md:text-sm">
                    {sp.subtitle}
                  </p>
                  <p className="mt-1 max-w-[52ch] text-xs leading-relaxed text-paper/75 opacity-0 transition-opacity duration-300 group-data-[portal-active=true]:opacity-100 md:text-sm">
                    {sp.body}
                  </p>
                </div>
                {/* Only the front (active) frame takes pointer events, so this opens the card's own Super Power page */}
                <Link
                  href={sp.href}
                  className="group/cta inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full max-md:rounded-[11px] bg-lime px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-night opacity-0 transition-[opacity,background-color] duration-300 hover:bg-paper group-data-[portal-active=true]:opacity-100"
                >
                  {sp.cta} <span aria-hidden className="transition-transform group-hover/cta:translate-x-1">&rarr;</span>
                </Link>
              </div>
            </div>
          ),
        }
      }),
    [],
  )

  // Jump master timeline cleanly via Lenis to bring portal scene i directly to front
  const jumpToPortalScene = useCallback(
    (index: number) => {
      const n = scenes.length
      if (n === 0) return
      const clamped = Math.max(0, Math.min(n - 1, index))
      const st = stRef.current
      if (!st) return

      const crossover = isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover
      const portalStart = JOURNEY.intro + JOURNEY.stream + crossover
      const portalDur = Math.max(1, n - 1) * JOURNEY.portalScrollLength
      const totalScreens = portalStart + portalDur + JOURNEY.outro
      const targetScreen = portalStart + clamped * JOURNEY.portalScrollLength
      const targetY = st.start + (st.end - st.start) * (targetScreen / totalScreens)

      const lenis = getLenis()
      if (lenis) {
        lenis.scrollTo(targetY, {
          duration: 1.1,
          easing: easePower2InOut,
        })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
    },
    [isCompact, scenes.length],
  )

  const phaseMarkers: TimelinePhaseMarker[] = useMemo(() => {
    const crossStart = JOURNEY.intro + JOURNEY.stream
    const crossover = isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover
    const portalStart = crossStart + crossover
    const portalDur = Math.max(1, scenes.length - 1) * JOURNEY.portalScrollLength
    const total = portalStart + portalDur + JOURNEY.outro
    return [
      { id: 'intro', label: 'Intro', startScreen: 0, ratio: 0 },
      { id: 'stream', label: 'Stream', startScreen: JOURNEY.intro, ratio: JOURNEY.intro / total },
      { id: 'crossover', label: 'Crossover', startScreen: crossStart, ratio: crossStart / total },
      { id: 'portal', label: 'Portal', startScreen: portalStart, ratio: portalStart / total },
    ]
  }, [isCompact, scenes.length])

  const jumpToPhase = useCallback((phaseKey: TimelinePhaseKey) => {
    const st = stRef.current
    const tl = tlRef.current
    if (!st || !tl) return
    const labelTime = tl.labels[phaseKey]
    if (typeof labelTime !== 'number') return
    const dur = tl.duration() || 1
    const rawY = st.start + (st.end - st.start) * (labelTime / dur)
    const targetY = labelTime > 0 ? Math.min(st.end, Math.ceil(rawY) + 1) : st.start
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(targetY, {
        duration: 1.0,
        easing: easePower2InOut,
      })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  // Single master ScrollTrigger + Timeline orchestrating intro -> stream -> crossover -> portal
  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const sheetWrap = sheetWrapRef.current
    const centerText = centerTextRef.current
    const dotsEl = dotsRef.current
    if (!section || !stage || !sheetWrap || !centerText || !dotsEl || reduceMotion) {
      return
    }

    ensureGsap()

    const n = scenes.length
    const crossStart = JOURNEY.intro + JOURNEY.stream
    const crossover = isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover
    const portalStart = crossStart + crossover
    const portalCutoff = portalStart - 0.05
    const portalDur = Math.max(1, n - 1) * JOURNEY.portalScrollLength
    const portalEnd = portalStart + portalDur
    const outroDur = JOURNEY.outro
    const totalScreens = portalEnd + outroDur

    const enterState = { e: 0 }
    const portalState = { p: 0 }
    const exitState = { x: 0 }
    let prevScrollScreens = 0
    let prevVelMs = performance.now()
    let smoothedVel = 0
    let prevPerfMs = performance.now()
    let stageMarkers: TimelinePhaseMarker[] = []

    const syncThresholdState = (t: number) => {
      const nextPastCutoff = t >= portalCutoff
      if (nextPastCutoff !== pastCutoffRef.current) {
        pastCutoffRef.current = nextPastCutoff
        setPastPortalCutoff(nextPastCutoff)
        sheetWrap.style.visibility = nextPastCutoff ? 'hidden' : 'visible'
      }

      const nextDots = t >= portalStart - 0.15 && t <= portalEnd + 0.12
      if (nextDots !== dotsIntRef.current) {
        dotsIntRef.current = nextDots
        setDotsInteractive(nextDots)
      }
    }

    const resolvePhase = (t: number): JourneyPhase =>
      t < JOURNEY.intro
        ? 'Intro'
        : t < crossStart
          ? 'Stream'
          : t < portalStart
            ? 'Crossover'
            : 'Portal'

    const syncDebug = (
      t: number,
      progress: number,
      enterVal: number,
      portalVal: number,
      frameDeltaMs: number,
      forceLog = false,
    ) => {
      const phase = resolvePhase(t)
      const phaseKey = phase.toLowerCase()
      const idx = activeSceneIdxRef.current
      const scene = SUPER_POWERS[idx] ?? SUPER_POWERS[0]

      if (playheadRef.current) {
        playheadRef.current.style.left = `${(Math.max(0, Math.min(1, progress)) * 100).toFixed(2)}%`
      }
      if (markerRailRef.current) {
        const ticks = markerRailRef.current.querySelectorAll<HTMLElement>('[data-timeline-marker]')
        ticks.forEach((tick) => {
          const isCurrent = tick.dataset.timelineMarker === phaseKey
          tick.dataset.active = isCurrent ? 'true' : 'false'
        })
      }

      if (
        loggingEnabledRef.current &&
        (forceLog || phase !== lastLoggedPhaseRef.current)
      ) {
        lastLoggedPhaseRef.current = phase
        console.debug(
          `[PowersJourney] phase="${phaseKey}" t=${t.toFixed(2)}/${totalScreens.toFixed(2)}vh progress=${progress.toFixed(3)} dt=${frameDeltaMs.toFixed(1)}ms enter=${enterVal.toFixed(2)} portal=${portalVal.toFixed(2)} scene=${idx + 1}/${n}`,
        )
      }

      debugRef.current?.update({
        scrollProgress: progress,
        timelineScreens: t,
        totalScreens,
        viewportHeight: window.innerHeight,
        activeSceneIndex: idx,
        sceneCount: n,
        activeSceneTitle: scene.title,
        enterProgress: enterVal,
        portalProgress: portalVal,
        frameDeltaMs,
        phase,
        markers: stageMarkers,
      })
    }

    const ctx = gsap.context(() => {
      gsap.set(sheetWrap, { opacity: 1, scale: 1 })
      gsap.set(centerText, { opacity: 1, scale: 1 })
      gsap.set(dotsEl, { opacity: 0 })
      if (scrollCueRef.current) {
        gsap.set(scrollCueRef.current, { opacity: 1 })
      }
      if (boomRingsRef.current) {
        gsap.set(boomRingsRef.current, { opacity: 0, scale: 0.72 })
      }
      if (portfolioBridgeRef.current) {
        gsap.set(portfolioBridgeRef.current, { opacity: 0, scale: 0.92, y: 20 })
      }

      const tl = gsap.timeline({
        onUpdate: () => {
          const nowMs = performance.now()
          const rawDt = nowMs - prevPerfMs
          prevPerfMs = nowMs
          const frameDeltaMs = rawDt > 0 && rawDt < 250 ? rawDt : 16.7

          const t = tl.time()

          syncThresholdState(t)

          const enterVal = t >= portalStart ? 1 : enterState.e
          const portalVal = t <= portalStart ? 0 : portalState.p
          const exitVal = t <= portalEnd ? 0 : exitState.x
          // Update Portal enter, travel, and final SEO zoom-through exit
          portalRef.current?.setEnter(enterVal)
          portalRef.current?.setProgress(portalVal)
          portalRef.current?.setExit(exitVal)

          // Drive radial Boom Tube depth rings throughout zoom-through, portal, and exit fade
          if (boomRingsRef.current) {
            const warpWave = ((portalVal * Math.max(1, n - 1)) % 1)
            const streamZoom = Math.min(1, Math.max(0, (t - JOURNEY.intro) / JOURNEY.stream))
            const ringScale = 0.72 + streamZoom * 0.14 + enterVal * 0.24 + warpWave * 0.24 + exitVal * 0.35
            let ringAlpha = 0
            if (t < JOURNEY.intro) {
              ringAlpha = 0
            } else if (t < crossStart) {
              ringAlpha = streamZoom * 0.32
            } else if (t < portalStart) {
              ringAlpha = Math.min(1, 0.32 + enterVal * 0.85)
            } else if (t <= portalEnd) {
              ringAlpha = 1
            } else {
              ringAlpha = Math.max(0, 1 - exitVal * 1.4)
            }
            boomRingsRef.current.style.opacity = ringAlpha.toFixed(3)
            boomRingsRef.current.style.transform = `scale(${ringScale.toFixed(3)})`
          }

          const normProgress = stRef.current
            ? stRef.current.progress
            : totalScreens > 0
              ? t / totalScreens
              : 0
          syncDebug(t, normProgress, enterVal, portalVal, frameDeltaMs)
        },
      })

      // Discrete GSAP labels + phase boundary markers along the master timeline
      tl.addLabel('intro', 0)
      tl.addLabel('stream', JOURNEY.intro)
      tl.addLabel('crossover', crossStart)
      tl.addLabel('portal', portalStart)

      stageMarkers = (
        [
          { id: 'intro', label: 'Intro', startScreen: tl.labels.intro ?? 0 },
          { id: 'stream', label: 'Stream', startScreen: tl.labels.stream ?? JOURNEY.intro },
          { id: 'crossover', label: 'Crossover', startScreen: tl.labels.crossover ?? crossStart },
          { id: 'portal', label: 'Portal', startScreen: tl.labels.portal ?? portalStart },
        ] as const
      ).map((m) => ({
        id: m.id,
        label: m.label,
        startScreen: m.startScreen,
        ratio: totalScreens > 0 ? m.startScreen / totalScreens : 0,
      }))

      // Position stage discrete marker elements from GSAP timeline labels
      if (markerRailRef.current) {
        stageMarkers.forEach((m) => {
          const tickEl = markerRailRef.current?.querySelector<HTMLElement>(
            `[data-timeline-marker="${m.id}"]`,
          )
          if (tickEl) {
            gsap.set(tickEl, { left: `${(m.ratio * 100).toFixed(2)}%` })
          }
        })
      }

      // Discrete phase-entry call markers so ScrollTrigger scrubbing hits explicit phase checkpoints
      stageMarkers.forEach((m) => {
        tl.call(
          () => {
            if (!loggingEnabledRef.current) return
            const tNow = tl.time()
            const prog = stRef.current ? stRef.current.progress : tNow / (totalScreens || 1)
            syncDebug(
              tNow,
              prog,
              tNow >= portalStart ? 1 : enterState.e,
              tNow <= portalStart ? 0 : portalState.p,
              16.7,
              true,
            )
          },
          [],
          m.startScreen,
        )
      })

      // 1. Intro + Stream [0 .. crossStart]: Contact Sheet & headline arrive rising from below About,
      // then build forward zoom-through momentum as the tunnel opens
      tl.to(
        sheetWrap,
        {
          scale: 1.18,
          duration: crossStart,
          ease: 'power1.in',
          immediateRender: false,
        },
        0,
      )
      tl.to(
        centerText,
        {
          scale: 1.14,
          duration: crossStart,
          ease: 'power1.in',
          immediateRender: false,
        },
        0,
      )

      // 2. Crossover: Visitor zooms straight through center title & streaming Contact Sheet until Branding & Identity arrives
      const fadeOutDur = crossover * 0.36
      const sheetExitStart = crossStart + crossover * 0.04
      const sheetExitDur = crossover * 0.66

      // (a) Center text zooms past camera & dissolves cleanly before tunnel opens
      tl.to(
        centerText,
        {
          scale: 2.25,
          opacity: 0,
          duration: fadeOutDur,
          ease: 'power2.in',
          immediateRender: false,
        },
        crossStart,
      )

      // (b) Sheet wrapper surges outward past viewport edges
      tl.to(
        sheetWrap,
        {
          scale: JOURNEY.sheetEndScale,
          opacity: 0,
          duration: sheetExitDur,
          ease: 'power2.in',
          immediateRender: false,
        },
        sheetExitStart,
      )

      // (c) Portal enters smoothly across crossover through the center hole once title begins passing camera
      tl.to(
        enterState,
        {
          e: 1,
          duration: crossover * 0.88,
          ease: 'power2.out',
        },
        crossStart + crossover * 0.12,
      )

      // (d) Pager dots fade in over final third of crossover
      tl.to(
        dotsEl,
        {
          opacity: 1,
          duration: crossover * 0.3,
          ease: 'power2.inOut',
        },
        crossStart + crossover * 0.7,
      )

      // (e) Fade minimal bottom SCROLL hairline cue near the end of portal travel
      if (scrollCueRef.current) {
        tl.to(
          scrollCueRef.current,
          {
            opacity: 0,
            duration: 0.35,
            ease: 'power2.inOut',
            immediateRender: false,
          },
          portalEnd - 0.55,
        )
      }

      // 3. Portal: linear camera travel through 5 nested concentric frames (Branding & Identity -> SEO)
      tl.to(
        portalState,
        {
          p: 1,
          duration: portalDur,
          ease: 'none',
        },
        portalStart,
      )

      // 4. Outro: SEO card zooms through camera while Portfolio header rises seamlessly from center into view
      tl.to(
        dotsEl,
        {
          opacity: 0,
          duration: outroDur * 0.25,
          ease: 'power2.out',
          immediateRender: false,
        },
        portalEnd + outroDur * 0.08,
      )

      tl.to(
        exitState,
        {
          x: 1,
          duration: outroDur * 0.84,
          ease: 'power2.inOut',
        },
        portalEnd + outroDur * 0.14,
      )

      if (portfolioBridgeRef.current) {
        tl.to(
          portfolioBridgeRef.current,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: outroDur * 0.68,
            ease: 'power3.out',
          },
          portalEnd + outroDur * 0.26,
        )
      }

      const st = ScrollTrigger.create({
        trigger: section,
        pin: stage,
        start: 'top top',
        end: () => `+=${totalScreens * window.innerHeight}`,
        scrub: JOURNEY.scrub,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tl,
        onUpdate: (self) => {
          const nowMs = performance.now()
          const dtSec = Math.max(0.004, Math.min(0.1, (nowMs - prevVelMs) / 1000))
          prevVelMs = nowMs

          const scrollScreens = self.progress * totalScreens
          const dScreens = scrollScreens - prevScrollScreens
          prevScrollScreens = scrollScreens

          const instVel = Math.abs(dScreens) < 1.5 ? dScreens / dtSec : 0
          smoothedVel += (instVel - smoothedVel) * 0.25

          const tNow = tl.time()
          if (tNow < portalStart + 0.05 || scrollScreens < portalStart + 0.05) {
            const absVel = Math.abs(smoothedVel)
            if (absVel < 0.01) {
              sheetRef.current?.boost(0)
            } else {
              const dir = smoothedVel < 0 ? -1 : 1
              let mult = Math.min(maxSpeedMultiplier, 1 + velocityGain * absVel)
              const crossT = Math.max(tNow, scrollScreens)
              if (crossT > crossStart) {
                const crossP = easePower2InOut((crossT - crossStart) / crossover)
                mult *= 1 + 0.55 * crossP
              }
              sheetRef.current?.boost(dir * mult - 1, boostHold)
            }
          }
        },
      })

      // Opening title grows from small to full size while the section scrolls up into view.
      // Scales the inner block so it never fights the timeline's own zoom on centerText.
      const titleBlock = centerText.firstElementChild
      if (titleBlock) {
        gsap.fromTo(
          titleBlock,
          { scale: 0.5, opacity: 0.2 },
          {
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: JOURNEY.scrub },
          },
        )
      }

      prevScrollScreens = st.progress * totalScreens
      tlRef.current = tl
      stRef.current = st
      portalRef.current?.setEnter(0)
      portalRef.current?.setProgress(0)
      syncDebug(0, st.progress, 0, 0, 16.7)
    }, section)

    let lastWidth = window.innerWidth
    const onResize = () => {
      // Mobile URL-bar show/hide only changes height: refreshing then makes the pin jump
      if (window.innerWidth === lastWidth) return
      lastWidth = window.innerWidth
      ScrollTrigger.refresh()
      const currentSt = stRef.current
      const p = currentSt ? currentSt.progress : 0
      const t = p * totalScreens
      syncDebug(
        t,
        p,
        t >= portalStart ? 1 : enterState.e,
        t <= portalStart ? 0 : portalState.p,
        16.7,
      )
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      tlRef.current = null
      stRef.current = null
      ctx.revert()
    }
  }, [isCompact, reduceMotion, scenes.length])

  // Reduced motion: simple opacity fade on vertical stack
  useEffect(() => {
    if (!reduceMotion) return
    const cards = reducedCardsRef.current.filter((el): el is HTMLElement => Boolean(el))
    if (!cards.length) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            ;(entry.target as HTMLElement).style.opacity = '1'
          }
        })
      },
      { threshold: 0.15 },
    )
    cards.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [reduceMotion])

  const sheetPaused = !onScreen || pastPortalCutoff || reduceMotion

  if (reduceMotion) {
    return (
      <section
        id="super-powers"
        ref={sectionRef}
        className="relative bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)] text-night"
        style={{ overflowX: 'clip' }}
      >
        <div className="mx-auto flex max-w-[680px] flex-col items-center px-6 pt-20 pb-10 text-center">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">Our Super Powers</p>
          <p className="mb-6 max-w-[42ch] text-base font-medium leading-relaxed text-night">
            Five things we&rsquo;re ridiculously good at. Pick one, or take the full team.
          </p>
          <h2 className="auverta-headline text-[clamp(36px,5vw,72px)] text-night">
            <span>Different skills.</span>{' '}
            <span className="text-violet">One big picture.</span>
          </h2>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-night/75">
            Each Super Power is great on its own. Together, they&rsquo;re unstoppable. Everything we make fits together like puzzle pieces, so your brand looks and sounds like you everywhere people meet it.
          </p>
        </div>

        <div inert className="pointer-events-none h-screen min-h-[520px] w-full border-y border-night/10">
          <ContactSheet
            items={CONTACT_ITEMS}
            count={isCompact ? 12 : 22}
            speed={0.11}
            rush={0.42}
            spiral={0}
            blankArea={0.24}
            size={0.14}
            sizeVariance={0.22}
            aspect={0.8}
            radius={10}
            border={0.014}
            borderColor="#FFFFFF"
            rim={0.12}
            roll={0}
            develop={0.9}
            edgeFade={0.4}
            shadow={0.58}
            hoverSlow={0.65}
            catchOnHover={false}
            captions={true}
            dpr={isCompact ? 1.5 : 2}
            wheel={false}
            draggable={false}
            backgroundColor="#faf9fc"
            paused={true}
            ariaLabel="Auverta work and ideas on a static contact sheet."
          />
        </div>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 py-16 md:px-12">
          {scenes.map((scene, i) => (
            <article
              key={scene.id ?? i}
              ref={(el) => {
                reducedCardsRef.current[i] = el
              }}
              aria-label={scene.label}
              style={{
                background: scene.background,
                borderRadius: '14px',
                border: `1px solid ${scene.accent ?? 'rgba(19,13,42,0.16)'}`,
                opacity: i === 0 ? 1 : 0.35,
              }}
              className="relative min-h-[68vh] w-full overflow-hidden transition-opacity duration-500 auverta-card-shadow"
            >
              {scene.content}
            </article>
          ))}
        </div>

        {/* Reduced motion Portfolio lead */}
        <div className="mx-auto max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-12 pb-6">
          <h2 className="auverta-headline text-[clamp(36px,5.2vw,76px)] text-night">
            Proof, built <span className="text-violet">(in).</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-base leading-[1.65] text-night/75 md:text-lg">
            Don&rsquo;t take our word for it. Here&rsquo;s some of what we&rsquo;ve been up to.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      id="super-powers"
      ref={sectionRef}
      className="relative bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)] text-night"
      style={{ overflowX: 'clip' }}
    >
      <div
        ref={stageRef}
        data-tour-target="powers-portal"
        className="relative h-screen min-h-[560px] w-full overflow-hidden"
      >
        {/* Layer 0: Subtle concentric Boom Tube warp depth rings */}
        <div
          ref={boomRingsRef}
          aria-hidden="true"
          style={{ willChange: 'transform, opacity' }}
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden opacity-0"
        >
          <div className="absolute h-[42vmin] w-[42vmin] rounded-full border border-violet/10" />
          <div className="absolute h-[70vmin] w-[70vmin] rounded-full border border-night/[0.06]" />
          <div className="absolute h-[104vmin] w-[104vmin] rounded-full border border-violet/[0.07]" />
          <div className="absolute h-[142vmin] w-[142vmin] rounded-full border border-night/[0.04]" />
        </div>

        {/* Layer 1 (bottom): Controlled 3D Concentric Boom Tube Scroll Portal */}
        <ScrollPortal
          ref={portalRef}
          controlled
          scenes={scenes}
          frameDepth={1.32}
          perspective={780}
          frameRadius={14}
          frameBorder={1}
          hold={0.14}
          dim={0.36}
          dimColor="#faf9fc"
          accent="rgba(19, 13, 42, 0.16)"
          onSceneChange={(idx) => {
            activeSceneIdxRef.current = idx
            setActiveSceneIdx(idx)
          }}
        />

        {/* Layer 2: Expanding & dissolving Contact Sheet wrapper */}
        <div
          ref={sheetWrapRef}
          data-tour-target="powers-intro-stream"
          inert
          style={{
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <ContactSheet
            ref={sheetRef}
            items={CONTACT_ITEMS}
            // Opening = lab concept A fly-out on the light paper background (owner asked for white, 2026-12-07).
            count={isCompact ? 12 : 18}
            // Camera fly-through: speed 0.83 = ~4.8s per card from far to past the camera
            perspective
            speed={0.83}
            rush={0.4}
            spiral={0}
            // Clear circle behind the centre title (fraction of the half-diagonal); phones need more
            blankArea={isCompact ? 0.55 : 0.42}
            size={0.16}
            sizeVariance={0.3}
            aspect={0.8}
            radius={10}
            border={0}
            borderColor="#FFFFFF"
            rim={0.2}
            roll={0}
            develop={0.85}
            shadow={0.5}
            edgeFade={0.35}
            hoverSlow={0.65}
            catchOnHover={false}
            captions={false}
            dpr={isCompact ? 1.5 : 2}
            wheel={false}
            draggable={false}
            backgroundColor="#faf9fc"
            paused={sheetPaused}
            ariaLabel="Auverta work and ideas streaming out of the centre."
          />
        </div>

        {/* Layer 3: Center title visible during intro & stream, fades out before tunnel takes focus */}
        <div
          ref={centerTextRef}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6"
        >
          <div
            data-tour-target="powers-intro-title"
            className="flex max-w-[560px] flex-col items-center rounded-full bg-[radial-gradient(ellipse_at_center,rgba(250,249,252,0.92)_0%,rgba(250,249,252,0.6)_58%,transparent_80%)] px-6 py-7 text-center"
          >
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">
              Our Super Powers
            </p>
            <p className="mb-5 max-w-[38ch] text-sm font-medium leading-relaxed text-night md:text-base">
              Five things we&rsquo;re ridiculously good at. Pick one, or take the full team.
            </p>
            <h2 className="auverta-headline text-center text-[clamp(30px,4.2vw,58px)] text-night">
              <span className="block">Different skills.</span>
              <span className="block text-violet">One big picture.</span>
            </h2>
            <p className="mt-3.5 max-w-[38ch] text-sm leading-relaxed text-night/70 md:text-base">
              Each Super Power is great on its own. Together, they&rsquo;re unstoppable. Everything we make fits together like puzzle pieces, so your brand looks and sounds like you everywhere people meet it.
            </p>
          </div>
        </div>

        {/* Layer 3.2: Portfolio arrival stage revealed smoothly inside the zooming SEO frame */}
        <div
          ref={portfolioBridgeRef}
          style={{
            opacity: 0,
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute inset-0 z-[15] flex items-end px-[clamp(20px,5vw,72px)] pb-4 md:pb-6"
        >
          <div className="mx-auto w-full max-w-[1280px]">
            <h2 className="auverta-headline max-w-[14ch] text-[clamp(38px,5.8vw,86px)] text-night">
              Proof, built <span className="text-violet">(in).</span>
            </h2>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-[46ch] text-base leading-[1.65] text-night/75 md:text-lg">
                Don&rsquo;t take our word for it. Here&rsquo;s some of what we&rsquo;ve been up to.
              </p>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-night/55">
                <span>Portfolio archive below</span>
                <span aria-hidden="true">&darr;</span>
              </span>
            </div>
          </div>
        </div>

        {/* Layer 3.5: Minimal center-bottom SCROLL cue mirroring reference tunnel */}
        <div
          ref={scrollCueRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-night/55 select-none md:bottom-6"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.26em]">Scroll</span>
          <span className="block h-5 w-px bg-night/30" />
        </div>

        {/* Layer 4 (top): Portal pager dots, hidden on request (kept in the DOM so GSAP refs resolve) */}
        <nav
          ref={dotsRef}
          aria-label="Super Powers portal frames"
          style={{
            opacity: 0,
            pointerEvents: dotsInteractive ? 'auto' : 'none',
          }}
          className={`absolute z-30 hidden items-center gap-1.5 ${
            isCompact
              ? 'bottom-[86px] left-1/2 -translate-x-1/2 flex-row'
              : 'right-5 top-1/2 -translate-y-1/2 flex-col'
          }`}
        >
          {SUPER_POWERS.map((sp, i) => {
            const active = i === activeSceneIdx
            const dotColor = active
              ? sp.accent === '#baff00' || sp.accent === '#facce5'
                ? '#5a1cff'
                : sp.accent
              : 'rgba(19, 13, 42, 0.22)'
            return (
              <button
                key={sp.id}
                type="button"
                tabIndex={dotsInteractive ? 0 : -1}
                onClick={() => jumpToPortalScene(i)}
                aria-label={`Go to ${sp.title}`}
                aria-current={active ? 'true' : undefined}
                style={{ outlineColor: '#5a1cff' }}
                className="group flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  style={{
                    backgroundColor: dotColor,
                    transform: active ? 'scale(1.35)' : 'scale(1)',
                  }}
                  className="block h-2.5 w-2.5 rounded-full transition-transform duration-200 md:group-hover:scale-125"
                />
              </button>
            )
          })}
        </nav>

        {/* Layer 5: Debug UI & timeline phase markers (opt-in only via ?debug=1 or Shift+D) */}
        {showDebug && (
          <>
            <div
              ref={markerRailRef}
              aria-hidden="true"
              data-testid="powers-timeline-markers"
              className="pointer-events-none absolute inset-x-4 bottom-0 z-30 h-5 select-none md:inset-x-6"
            >
              <div className="absolute inset-x-0 bottom-1.5 h-px bg-night/15" />
              <span
                ref={playheadRef}
                style={{ left: '0%' }}
                className="absolute bottom-0.5 h-2.5 w-0.5 -translate-x-1/2 rounded-full bg-violet shadow-[0_0_8px_rgba(90,28,255,0.6)]"
              />
              {phaseMarkers.map((marker) => {
                const barColor =
                  marker.id === 'intro'
                    ? 'bg-night/65'
                    : marker.id === 'stream'
                      ? 'bg-violet'
                      : marker.id === 'crossover'
                        ? 'bg-pink'
                        : 'bg-night'
                const shortTag = marker.id[0].toUpperCase()
                return (
                  <div
                    key={marker.id}
                    data-timeline-marker={marker.id}
                    data-active={marker.id === 'intro' ? 'true' : 'false'}
                    style={{ left: `${(marker.ratio * 100).toFixed(2)}%` }}
                    className={`group absolute bottom-0 flex flex-col data-[active=true]:opacity-100 data-[active=false]:opacity-65 ${
                      marker.ratio === 0 ? 'items-start translate-x-0' : 'items-center -translate-x-1/2'
                    }`}
                  >
                    <span className="mb-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-night/75 group-data-[active=true]:text-violet">
                      <span className="sm:hidden">{shortTag}</span>
                      <span className="hidden sm:inline">{marker.id}</span>
                    </span>
                    <span className={`block h-2.5 w-0.5 rounded-full ${barColor}`} />
                  </div>
                )
              })}
            </div>

            <DebugOverlay
              ref={debugRef}
              initialViewportHeight={viewportHeight}
              initialTotalScreens={
                JOURNEY.intro +
                JOURNEY.stream +
                (isCompact ? JOURNEY.crossoverMobile : JOURNEY.crossover) +
                Math.max(1, scenes.length - 1) * JOURNEY.portalScrollLength +
                JOURNEY.outro
              }
              initialSceneTitle={SUPER_POWERS[activeSceneIdx]?.title ?? SUPER_POWERS[0].title}
              initialMarkers={phaseMarkers}
              sceneCount={scenes.length}
              activeSceneIndex={activeSceneIdx}
              onJumpToPhase={jumpToPhase}
              onToggleLogging={(enabled) => {
                loggingEnabledRef.current = enabled
              }}
            />
          </>
        )}
      </div>
    </section>
  )
}
