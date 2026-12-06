'use client'

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { ensureGsap, getLenis, gsap, prefersReducedMotion, ScrollTrigger } from '@/src/lib/motion'
import type { ScrollPortalHandle, ScrollPortalProps, ScrollPortalScene } from './types'

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const d = edge1 - edge0
  if (Math.abs(d) < 1e-6) return x >= edge1 ? 1 : 0
  const t = clamp((x - edge0) / d, 0, 1)
  return t * t * (3 - 2 * t)
}

function easePower2InOut(t: number): number {
  const x = clamp(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

interface PortalGeometry {
  isMobile: boolean
  effDepth: number
  effPerspective: number
  spacing: number
  enterFrom: number
}

export function computePortalGeometry(
  viewportWidth: number,
  frameDepth: number,
  perspective: number,
  mobileBreakpoint: number,
): PortalGeometry {
  const isMobile = viewportWidth < mobileBreakpoint
  const effDepth = isMobile ? frameDepth * 0.7 : frameDepth
  const effPerspective = isMobile ? perspective * 0.8 : perspective
  const spacing = effDepth * effPerspective * 0.5
  const enterFrom = 4.2 * effPerspective
  return { isMobile, effDepth, effPerspective, spacing, enterFrom }
}

export function computeSegmentCam(
  progress: number,
  n: number,
  spacing: number,
  hold: number,
): number {
  if (n <= 1 || spacing <= 0) return 0
  const p = clamp(progress, 0, 1)
  if (p >= 1) return (n - 1) * spacing

  const clampedHold = clamp(hold, 0, 0.85)
  const segLen = 1 / (n - 1)
  const segIndex = Math.min(n - 2, Math.floor(p / segLen))
  const localU = clamp((p - segIndex * segLen) / segLen, 0, 1)
  const moveShare = Math.max(1e-4, 1 - clampedHold)
  const eased =
    localU <= clampedHold ? 0 : easePower2InOut((localU - clampedHold) / moveShare)
  return (segIndex + eased) * spacing
}

interface FrameRenderState {
  z: number
  opacity: number
  hidden: boolean
  dimOpacity: number
  canClickBehind: boolean
}

export function computeFrameStates(
  enter: number,
  progress: number,
  n: number,
  geometry: PortalGeometry,
  hold: number,
  dim: number,
  exit = 0,
): {
  cam: number
  entering: boolean
  activeIndex: number
  frames: FrameRenderState[]
} {
  const e = clamp(enter, 0, 1)
  const x = clamp(exit, 0, 1)
  const entering = e < 1 - 1e-4
  const clampedDim = clamp(dim, 0, 1)
  const exitOffset = x > 1e-4 ? easePower2InOut(x) * geometry.effPerspective * 0.44 : 0
  const cam = entering
    ? (1 - e) * -geometry.enterFrom
    : computeSegmentCam(progress, n, geometry.spacing, hold) + exitOffset

  let activeIndex = 0
  if (!entering && n > 0) {
    let minAbsZ = Infinity
    for (let i = 0; i < n; i++) {
      const z = cam - i * geometry.spacing
      const absZ = Math.abs(z)
      if (absZ < minAbsZ) {
        minAbsZ = absZ
        activeIndex = i
      }
    }
  }

  const pastLimit = geometry.effPerspective * 0.36
  const invSpacing = geometry.spacing > 1e-4 ? 1 / geometry.spacing : 0
  const enterAlpha = clamp(e * 2.4, 0, 1)

  const frames: FrameRenderState[] = []
  for (let i = 0; i < n; i++) {
    const z = cam - i * geometry.spacing
    let opacity = 0
    let hidden = false
    let dimOpacity = 0

    if (entering) {
      if (i > 4) {
        opacity = 0
        hidden = true
      } else {
        const distAlpha = i <= 2.5 ? 1 : 1 - smoothstep(2.5, 4, i)
        opacity = enterAlpha * distAlpha
        hidden = opacity <= 0.002
        dimOpacity = clampedDim * Math.min(1, i / 3)
      }
    } else {
      const d = -z * invSpacing
      if (z > pastLimit || d > 4) {
        opacity = 0
        hidden = true
      } else if (z > 0) {
        opacity = 1 - smoothstep(geometry.effPerspective * 0.08, pastLimit, z)
        hidden = opacity <= 0.002
        dimOpacity = 0
      } else {
        opacity = d <= 2.5 ? 1 : 1 - smoothstep(2.5, 4, d)
        hidden = opacity <= 0.002
        dimOpacity = clampedDim * Math.min(1, Math.max(0, d) / 3)
      }
    }

    const canClickBehind =
      !entering && !hidden && i > activeIndex && z < -20 && opacity > 0.04

    frames.push({ z, opacity, hidden, dimOpacity, canClickBehind })
  }

  return { cam, entering, activeIndex, frames }
}

const ScrollPortal = forwardRef<ScrollPortalHandle, ScrollPortalProps>(
  function ScrollPortal(
    {
      id,
      scenes = [],
      frameDepth = 1,
      perspective = 1000,
      scrollLength = 1,
      frameRadius = 16,
      frameBorder = 1,
      scrub = 0.35,
      hold = 0,
      dim = 0.55,
      dimColor = '#000000',
      accent = 'rgba(255,255,255,0.18)',
      mobileBreakpoint = 768,
      onSceneChange,
      onRequestSceneScroll,
      className = '',
      controlled = false,
    },
    ref,
  ) {
    const sectionRef = useRef<HTMLElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const frameRefs = useRef<(HTMLDivElement | null)[]>([])
    const dimRefs = useRef<(HTMLDivElement | null)[]>([])
    const behindBtnRefs = useRef<(HTMLDivElement | null)[]>([])
    const reducedCardRefs = useRef<(HTMLElement | null)[]>([])

    const stRef = useRef<ScrollTrigger | null>(null)
    const progressRef = useRef<number>(0)
    const enterRef = useRef<number>(controlled ? 0 : 1)
    const exitRef = useRef<number>(0)
    const activeIdxRef = useRef<number>(0)
    const enteringStateRef = useRef<boolean>(controlled)

    const onSceneChangeRef = useRef(onSceneChange)
    const onRequestSceneScrollRef = useRef(onRequestSceneScroll)
    useEffect(() => {
      onSceneChangeRef.current = onSceneChange
      onRequestSceneScrollRef.current = onRequestSceneScroll
    }, [onSceneChange, onRequestSceneScroll])

    const [isMobile, setIsMobile] = useState(false)
    const [reduceMotion, setReduceMotion] = useState(false)
    const [activeIndex, setActiveIndex] = useState(0)
    const [isEntering, setIsEntering] = useState(controlled)
    const [inView, setInView] = useState(false)

    useEffect(() => {
      const mqMobile = window.matchMedia(`(max-width: ${mobileBreakpoint - 1}px)`)
      const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
      const sync = () => {
        setIsMobile(mqMobile.matches)
        setReduceMotion(mqReduced.matches || prefersReducedMotion())
      }
      queueMicrotask(sync)
      mqMobile.addEventListener('change', sync)
      mqReduced.addEventListener('change', sync)
      return () => {
        mqMobile.removeEventListener('change', sync)
        mqReduced.removeEventListener('change', sync)
      }
    }, [mobileBreakpoint])

    const getViewportWidth = useCallback(() => {
      return typeof window !== 'undefined' ? window.innerWidth : 1440
    }, [])

    const applyPortalState = useCallback(() => {
      const n = scenes.length
      if (n === 0) return

      const vw = getViewportWidth()
      const geometry = computePortalGeometry(
        vw,
        frameDepth,
        perspective,
        mobileBreakpoint,
      )
      const state = computeFrameStates(
        enterRef.current,
        progressRef.current,
        n,
        geometry,
        hold,
        dim,
        exitRef.current,
      )

      if (state.entering !== enteringStateRef.current) {
        enteringStateRef.current = state.entering
        setIsEntering(state.entering)
      }

      if (state.activeIndex !== activeIdxRef.current) {
        activeIdxRef.current = state.activeIndex
        setActiveIndex(state.activeIndex)
        onSceneChangeRef.current?.(state.activeIndex)
      }

      for (let i = 0; i < n; i++) {
        const frameEl = frameRefs.current[i]
        const dimEl = dimRefs.current[i]
        const behindEl = behindBtnRefs.current[i]
        const f = state.frames[i]
        if (!frameEl || !f) continue

        frameEl.style.transform = `translate3d(0, 0, ${f.z.toFixed(2)}px)`
        frameEl.style.opacity = f.opacity.toFixed(3)
        frameEl.style.visibility = f.hidden ? 'hidden' : 'visible'
        frameEl.style.willChange =
          !f.hidden && i >= state.activeIndex && i <= state.activeIndex + 2
            ? 'transform'
            : 'auto'

        if (dimEl) {
          dimEl.style.opacity = f.dimOpacity.toFixed(3)
        }
        if (behindEl) {
          behindEl.style.pointerEvents = f.canClickBehind ? 'auto' : 'none'
        }
      }
    }, [dim, frameDepth, getViewportWidth, hold, mobileBreakpoint, perspective, scenes.length])

    useImperativeHandle(
      ref,
      () => ({
        setProgress: (p: number) => {
          progressRef.current = clamp(p, 0, 1)
          applyPortalState()
        },
        setEnter: (e: number) => {
          enterRef.current = clamp(e, 0, 1)
          applyPortalState()
        },
        setExit: (x: number) => {
          exitRef.current = clamp(x, 0, 1)
          applyPortalState()
        },
      }),
      [applyPortalState],
    )

    // Scroll smoothly (1.1s power2.inOut) to bring scene i to front
    const scrollToScene = useCallback(
      (index: number) => {
        const n = scenes.length
        if (n === 0) return
        const clamped = clamp(index, 0, n - 1)

        if (controlled) {
          onRequestSceneScrollRef.current?.(clamped)
          return
        }

        if (reduceMotion) {
          const el = reducedCardRefs.current[clamped]
          if (el) el.scrollIntoView({ behavior: 'auto', block: 'center' })
          return
        }

        const st = stRef.current
        if (!st) return
        const ratio = n > 1 ? clamped / (n - 1) : 0
        const targetY = st.start + (st.end - st.start) * ratio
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
      [controlled, reduceMotion, scenes.length],
    )

    // Track viewport intersection for keyboard Up/Down/Left/Right navigation
    useEffect(() => {
      const target = controlled ? stageRef.current : sectionRef.current
      if (!target) return
      const io = new IntersectionObserver(
        (entries) => {
          setInView(Boolean(entries[0]?.isIntersecting))
        },
        { threshold: 0.15 },
      )
      io.observe(target)
      return () => io.disconnect()
    }, [controlled])

    useEffect(() => {
      if (!inView || reduceMotion) return
      const onKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        if (controlled && enteringStateRef.current) return

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          if (activeIdxRef.current < scenes.length - 1) {
            e.preventDefault()
            scrollToScene(activeIdxRef.current + 1)
          }
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          if (activeIdxRef.current > 0) {
            e.preventDefault()
            scrollToScene(activeIdxRef.current - 1)
          }
        }
      }
      window.addEventListener('keydown', onKeyDown)
      return () => window.removeEventListener('keydown', onKeyDown)
    }, [controlled, inView, reduceMotion, scenes.length, scrollToScene])

    // Standalone GSAP ScrollTrigger + Timeline (skipped in controlled mode)
    useEffect(() => {
      if (controlled) {
        enterRef.current = clamp(enterRef.current, 0, 1)
        applyPortalState()
        const onResize = () => applyPortalState()
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      }

      const section = sectionRef.current
      const stage = stageRef.current
      if (!section || !stage || reduceMotion || scenes.length === 0) return

      enterRef.current = 1
      enteringStateRef.current = false
      ensureGsap()

      const n = scenes.length
      const animState = { p: 0 }

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          onUpdate: () => {
            progressRef.current = animState.p
            applyPortalState()
          },
        })

        if (n > 1) {
          tl.to(animState, {
            p: 1,
            duration: n - 1,
            ease: 'none',
          })
        }

        const st = ScrollTrigger.create({
          trigger: section,
          pin: stage,
          start: 'top top',
          end: () =>
            `+=${Math.max(1, n - 1) * Math.max(0.2, scrollLength) * window.innerHeight}`,
          scrub: scrub === 0 ? true : scrub,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          animation: tl,
        })

        stRef.current = st
        progressRef.current = st.progress
        applyPortalState()
      }, section)

      const onResize = () => {
        ScrollTrigger.refresh()
        applyPortalState()
      }
      window.addEventListener('resize', onResize)

      return () => {
        window.removeEventListener('resize', onResize)
        stRef.current = null
        ctx.revert()
      }
    }, [
      applyPortalState,
      controlled,
      reduceMotion,
      scenes.length,
      scrollLength,
      scrub,
    ])

    // Reduced motion in standalone mode: plain vertical stack with simple intersection opacity fade
    useEffect(() => {
      if (controlled || !reduceMotion) return
      const cards = reducedCardRefs.current.filter((c): c is HTMLElement => Boolean(c))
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
      cards.forEach((c) => io.observe(c))
      return () => io.disconnect()
    }, [controlled, reduceMotion, scenes.length])

    const effPerspective = isMobile ? perspective * 0.8 : perspective
    const effDepth = isMobile ? frameDepth * 0.7 : frameDepth
    const spacing = effDepth * effPerspective * 0.5

    if (!controlled && reduceMotion) {
      return (
        <section
          id={id}
          ref={sectionRef}
          role="region"
          aria-label="Scroll Portal showcase"
          data-surface="dark"
          style={{ backgroundColor: dimColor }}
          className={`relative px-5 py-16 text-white md:px-12 ${className}`}
        >
          <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
            {scenes.map((scene, idx) => (
              <article
                key={scene.id ?? idx}
                ref={(el) => {
                  reducedCardRefs.current[idx] = el
                }}
                aria-label={scene.label}
                style={{
                  background: scene.background,
                  borderRadius: `${scene.radius ?? frameRadius}px`,
                  border:
                    frameBorder > 0
                      ? `${frameBorder}px solid ${scene.accent ?? accent}`
                      : 'none',
                  opacity: idx === 0 ? 1 : 0.35,
                }}
                className="relative min-h-[70vh] w-full overflow-hidden transition-opacity duration-500"
              >
                {scene.content}
              </article>
            ))}
          </div>
        </section>
      )
    }

    const stageMarkup = (
      <div
        ref={stageRef}
        role={controlled ? 'region' : undefined}
        aria-label={controlled ? 'Scroll Portal showcase' : undefined}
        className={
          controlled
            ? `pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`
            : 'relative h-screen min-h-[560px] w-full overflow-hidden select-none'
        }
      >
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{
            perspective: `${effPerspective}px`,
            perspectiveOrigin: '50% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {scenes.map((scene, i) => {
            const isActive = i === activeIndex && !isEntering
            const frameBorderCss =
              frameBorder > 0
                ? `${frameBorder}px solid ${scene.accent ?? accent}`
                : 'none'

            return (
              <div
                key={scene.id ?? i}
                ref={(el) => {
                  frameRefs.current[i] = el
                }}
                style={{
                  zIndex: scenes.length - i,
                  width: isMobile ? '86vw' : '72vw',
                  height: isMobile ? '64vh' : '72vh',
                  maxWidth: '1200px',
                  maxHeight: '760px',
                  borderRadius: `${scene.radius ?? frameRadius}px`,
                  border: frameBorderCss,
                  background: scene.background,
                  transform: `translate3d(0, 0, ${-i * spacing}px)`,
                }}
                className="pointer-events-none absolute overflow-hidden"
              >
                {/* Caller-supplied scene content; only active front frame receives pointer events */}
                <div
                  aria-label={scene.label}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  data-portal-active={isActive ? 'true' : 'false'}
                  className={`group relative z-20 h-full w-full ${
                    isActive ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {scene.content}
                </div>

                {/* Behind-frame atmospheric depth overlay fading softly over nested frames */}
                <div
                  ref={(el) => {
                    dimRefs.current[i] = el
                  }}
                  aria-hidden="true"
                  style={{
                    backgroundColor: dimColor,
                    opacity: i === 0 ? 0 : clamp(dim, 0, 1) * Math.min(1, i / 3),
                  }}
                  className="pointer-events-none absolute inset-0 z-25"
                />

                {/* Clickable hit-surface on visible behind frames (never active, never passed camera) */}
                {!isActive && !controlled && (
                  <div
                    ref={(el) => {
                      behindBtnRefs.current[i] = el
                    }}
                    aria-hidden="true"
                    data-portal-behind-frame={i}
                    onClick={() => scrollToScene(i)}
                    style={{ pointerEvents: 'none' }}
                    className="absolute inset-0 z-30 cursor-pointer"
                  />
                )}
              </div>
            )
          })}
        </div>

        {/* Dot pager rendered in standalone mode (controlled host renders its own crossover-synced pager) */}
        {!controlled && scenes.length > 1 && (
          <nav
            aria-label="Portal scenes"
            className={`absolute z-40 flex items-center gap-1.5 ${
              isMobile
                ? 'bottom-5 left-1/2 -translate-x-1/2 flex-row'
                : 'right-5 top-1/2 -translate-y-1/2 flex-col'
            }`}
          >
            {scenes.map((scene, i) => {
              const active = i === activeIndex
              const dotAccent = scene.accent ?? '#ffffff'
              return (
                <button
                  key={scene.id ?? i}
                  type="button"
                  onClick={() => scrollToScene(i)}
                  aria-label={scene.label ? `Go to ${scene.label}` : `Go to scene ${i + 1}`}
                  aria-current={active ? 'true' : undefined}
                  className="group flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                >
                  <span
                    style={{
                      backgroundColor: active ? dotAccent : 'rgba(255, 255, 255, 0.3)',
                      transform: active ? 'scale(1.35)' : 'scale(1)',
                    }}
                    className="block h-2.5 w-2.5 rounded-full transition-transform duration-200 md:group-hover:scale-125"
                  />
                </button>
              )
            })}
          </nav>
        )}
      </div>
    )

    if (controlled) {
      return stageMarkup
    }

    return (
      <section
        id={id}
        ref={sectionRef}
        role="region"
        aria-label="Scroll Portal showcase"
        data-surface="dark"
        style={{ backgroundColor: dimColor, overflowX: 'clip' }}
        className={`relative text-white ${className}`}
      >
        {stageMarkup}
      </section>
    )
  },
)

export default ScrollPortal
export { ScrollPortal }
export type { ScrollPortalHandle, ScrollPortalProps, ScrollPortalScene }
