'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { AuvaCharacter } from '@/src/components/ui/AuvaCharacter'
import {
  getStepsForSection,
  TOUR_SECTION_SELECTORS,
  type AuvaMood,
  type AuvaTourStep,
  type TourSectionId,
} from '@/src/lib/auvaTour'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

const TOUR_ACTOR_SIZE = 104
const TOUR_ACTOR_H = Math.round((TOUR_ACTOR_SIZE * 408) / 436)
const AUTO_STEP_MS = 3800

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function overlapArea(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
) {
  const x = Math.max(0, Math.min(ax + aw, bx + bw) - Math.max(ax, bx))
  const y = Math.max(0, Math.min(ay + ah, by + bh) - Math.max(ay, by))
  return x * y
}

function detectSectionAtCenter(): TourSectionId {
  const vh = window.innerHeight
  const centerY = vh * 0.5
  const ids: TourSectionId[] = ['hero', 'powers', 'flow', 'faq', 'cta']

  let bestId: TourSectionId = 'hero'
  let bestDist = Infinity

  for (const id of ids) {
    const el = document.querySelector<HTMLElement>(TOUR_SECTION_SELECTORS[id])
    if (!el) continue
    const r = el.getBoundingClientRect()
    if (r.top <= centerY && r.bottom >= centerY) {
      return id
    }
    const dist = r.top > centerY ? r.top - centerY : centerY - r.bottom
    if (dist < bestDist) {
      bestDist = dist
      bestId = id
    }
  }

  return bestId
}

function computeGutterBesideTarget(
  targetRect: DOMRect,
  keepouts: DOMRect[],
  vw: number,
  vh: number,
): {
  x: number
  y: number
  leanDeg: number
  eyeOffset: { x: number; y: number }
  bubbleSide: 'left' | 'right' | 'top'
} {
  const w = TOUR_ACTOR_SIZE
  const h = TOUR_ACTOR_H
  const margin = 16
  const pad = 24

  const candidates = [
    { x: targetRect.right + 28, y: targetRect.top + targetRect.height / 2 - h / 2, bias: 0 },
    { x: targetRect.left - w - 28, y: targetRect.top + targetRect.height / 2 - h / 2, bias: 0 },
    { x: targetRect.left - w - 24, y: targetRect.top - 12, bias: 12 },
    { x: targetRect.right + 24, y: targetRect.top - 12, bias: 12 },
    { x: targetRect.left + targetRect.width / 2 - w / 2, y: targetRect.top - h - 28, bias: 26 },
    { x: targetRect.left + targetRect.width / 2 - w / 2, y: targetRect.bottom + 28, bias: 30 },
  ]

  let best = {
    x: clamp(candidates[0].x, margin, vw - w - margin),
    y: clamp(candidates[0].y, margin + 70, vh - h - 24),
    score: Infinity,
  }

  for (const c of candidates) {
    const cx = clamp(c.x, margin, Math.max(margin, vw - w - margin))
    const cy = clamp(c.y, margin + 70, Math.max(margin + 70, vh - h - 24))

    let penalty =
      overlapArea(
        cx,
        cy,
        w,
        h,
        targetRect.left - pad,
        targetRect.top - pad,
        targetRect.width + pad * 2,
        targetRect.height + pad * 2,
      ) * 3

    for (const kr of keepouts) {
      penalty += overlapArea(
        cx,
        cy,
        w,
        h,
        kr.left - pad,
        kr.top - pad,
        kr.width + pad * 2,
        kr.height + pad * 2,
      )
    }

    const clampShift = Math.hypot(cx - c.x, cy - c.y)
    const score = penalty + clampShift * 2 + c.bias
    if (score < best.score) {
      best = { x: cx, y: cy, score }
    }
  }

  const targetCenterX = targetRect.left + targetRect.width / 2
  const targetCenterY = targetRect.top + targetRect.height / 2
  const actorCenterX = best.x + w / 2
  const actorCenterY = best.y + h / 2

  const dx = targetCenterX - actorCenterX
  const dy = targetCenterY - actorCenterY
  const len = Math.hypot(dx, dy) || 1
  const leanDeg = dx >= 0 ? 7 : -7

  let bubbleSide: 'left' | 'right' | 'top' = actorCenterX > vw * 0.56 ? 'left' : 'right'
  if (best.y > vh - 190) {
    bubbleSide = 'top'
  }

  return {
    x: best.x,
    y: best.y,
    leanDeg,
    eyeOffset: {
      x: clamp((dx / len) * 4, -4, 4),
      y: clamp((dy / len) * 4, -4, 4),
    },
    bubbleSide,
  }
}

const emptySubscribe = () => () => {}

export default function CallAuvaTour() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )

  const [preloaderReady, setPreloaderReady] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [reduced, setReduced] = useState(false)

  const [activeSection, setActiveSection] = useState<TourSectionId | null>(null)
  const [steps, setSteps] = useState<AuvaTourStep[]>([])
  const [stepIndex, setStepIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [flyingVisible, setFlyingVisible] = useState(false)
  const [bubbleOpen, setBubbleOpen] = useState(false)
  const [tourMood, setTourMood] = useState<AuvaMood>('excited')
  const [eyeOffset, setEyeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [bubbleSide, setBubbleSide] = useState<'left' | 'right' | 'top'>('left')
  const [bubbleCoords, setBubbleCoords] = useState<{ x: number; y: number }>({ x: 24, y: 24 })

  const pillRef = useRef<HTMLButtonElement>(null)
  const pauseBtnRef = useRef<HTMLButtonElement>(null)
  const flyingActorRef = useRef<HTMLDivElement>(null)

  const activeHighlightRef = useRef<{ el: HTMLElement; cls: string } | null>(null)
  const anchorScrollYRef = useRef<number>(0)
  const ignoringScrollUntilRef = useRef<number>(0)
  const flightPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const isDismissingRef = useRef<boolean>(false)
  const activeSectionRef = useRef<TourSectionId | null>(null)

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 767px)')
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setIsMobile(mqMobile.matches)
      setReduced(mqReduced.matches)
    }
    queueMicrotask(sync)
    mqMobile.addEventListener('change', sync)
    mqReduced.addEventListener('change', sync)
    return () => {
      mqMobile.removeEventListener('change', sync)
      mqReduced.removeEventListener('change', sync)
    }
  }, [])

  // Show and enable Call Auva only after preloader lifts
  useEffect(() => {
    const win = window as unknown as { __auvertaPreloaderLifted?: boolean }
    if (prefersReducedMotion() || win.__auvertaPreloaderLifted) {
      queueMicrotask(() => setPreloaderReady(true))
      return
    }
    const onLift = () => setPreloaderReady(true)
    window.addEventListener('auverta:preloader-lift', onLift, { once: true })
    const failsafe = window.setTimeout(onLift, 4200)
    return () => {
      window.clearTimeout(failsafe)
      window.removeEventListener('auverta:preloader-lift', onLift)
    }
  }, [])

  const clearHighlight = useCallback(() => {
    if (activeHighlightRef.current) {
      activeHighlightRef.current.el.classList.remove(activeHighlightRef.current.cls)
      activeHighlightRef.current = null
    }
    window.dispatchEvent(new CustomEvent('auva:focus', { detail: null }))
  }, [])

  // End tour: Auva turns happy and flies back into the Call Auva pill, disappearing cleanly from the page
  const endTour = useCallback(
    (quietlyScrolledAway = false) => {
      const sec = activeSectionRef.current
      if (!sec || isDismissingRef.current) return
      isDismissingRef.current = true

      clearHighlight()
      setBubbleOpen(false)
      setPaused(false)
      activeSectionRef.current = null
      setActiveSection(null)
      setSteps([])
      setStepIndex(0)

      const finishReset = () => {
        setFlyingVisible(false)
        setTourMood('happy')
        isDismissingRef.current = false
        window.setTimeout(() => {
          pillRef.current?.focus()
        }, 40)
      }

      if (quietlyScrolledAway || isMobile || prefersReducedMotion() || !flyingActorRef.current) {
        finishReset()
        return
      }

      const pillRect = pillRef.current?.getBoundingClientRect()
      const actor = flyingActorRef.current
      if (!pillRect) {
        finishReset()
        return
      }

      ensureGsap()
      setTourMood('happy')
      setEyeOffset({ x: 0, y: 0 })

      const startX = flightPosRef.current.x
      const startY = flightPosRef.current.y
      const endX = pillRect.left + pillRect.width / 2 - TOUR_ACTOR_SIZE / 2
      const endY = pillRect.top + pillRect.height / 2 - TOUR_ACTOR_H / 2
      const progress = { t: 0 }

      gsap.killTweensOf(progress)
      gsap.killTweensOf(actor)
      gsap.to(progress, {
        t: 1,
        duration: 0.65,
        ease: 'power3.inOut',
        onUpdate: () => {
          const p = progress.t
          const arcLift = -Math.sin(p * Math.PI) * 32
          const x = startX + (endX - startX) * p
          const y = startY + (endY - startY) * p + arcLift
          const s = 1 - p * 0.72
          gsap.set(actor, { x, y, scale: s, opacity: 1 - p * 0.85, rotation: Math.sin(p * Math.PI) * -6 })
        },
        onComplete: finishReset,
      })
    },
    [clearHighlight, isMobile],
  )

  const focusStep = useCallback(
    (step: AuvaTourStep, isFirstArrival: boolean) => {
      const targetEl = document.querySelector<HTMLElement>(step.selector)
      if (!targetEl) return

      clearHighlight()
      setTourMood(step.mood)

      if (step.focusEvent) {
        window.dispatchEvent(new CustomEvent('auva:focus', { detail: step.focusEvent }))
      }

      const isDark = Boolean(targetEl.closest('[data-surface="dark"]'))
      const cls = isDark ? 'auva-tour-highlight-dark' : 'auva-tour-highlight-light'
      targetEl.classList.add(cls)
      activeHighlightRef.current = { el: targetEl, cls }

      const positionAroundTarget = () => {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const rect = targetEl.getBoundingClientRect()

        const keepouts = Array.from(document.querySelectorAll<HTMLElement>('[data-auva-keepout]'))
          .filter((k) => k !== targetEl && !k.contains(targetEl))
          .map((k) => k.getBoundingClientRect())

        const gutter = computeGutterBesideTarget(rect, keepouts, vw, vh)
        setEyeOffset(gutter.eyeOffset)
        setBubbleSide(gutter.bubbleSide)
        setBubbleCoords({ x: gutter.x, y: gutter.y })

        if (isMobile || prefersReducedMotion()) {
          setBubbleOpen(true)
          return
        }

        const actor = flyingActorRef.current
        if (!actor) return

        ensureGsap()

        if (isFirstArrival) {
          // Emerge from the Call Auva pill on press and fly cleanly to the section content
          const pillRect = pillRef.current?.getBoundingClientRect()
          const startX = pillRect
            ? pillRect.left + pillRect.width / 2 - TOUR_ACTOR_SIZE / 2
            : vw - TOUR_ACTOR_SIZE - 28
          const startY = pillRect
            ? pillRect.top + pillRect.height / 2 - TOUR_ACTOR_H / 2
            : vh - TOUR_ACTOR_H - 28

          setFlyingVisible(true)
          setBubbleOpen(false)

          const dist = Math.hypot(gutter.x - startX, gutter.y - startY)
          const arcLift = -clamp(dist * 0.2, 36, 84)
          const anim = { t: 0 }

          gsap.set(actor, { x: startX, y: startY, scale: 0.3, opacity: 0.9, rotation: 0 })

          gsap
            .timeline()
            .to(actor, { y: startY - 22, scale: 0.95, opacity: 1, duration: 0.18, ease: 'power2.out' })
            .to(anim, {
              t: 1,
              duration: 0.85,
              ease: 'power3.inOut',
              onUpdate: () => {
                const p = anim.t
                const cx = startX + (gutter.x - startX) * p
                const cy = startY - 22 + (gutter.y - (startY - 22)) * p + Math.sin(p * Math.PI) * arcLift
                const s = 0.95 + p * 0.05
                const rot = gutter.leanDeg * p
                flightPosRef.current = { x: cx, y: cy }
                gsap.set(actor, { x: cx, y: cy, scale: s, opacity: 1, rotation: rot })
              },
              onComplete: () => {
                flightPosRef.current = { x: gutter.x, y: gutter.y }
                setBubbleOpen(true)
              },
            })
        } else {
          const startX = flightPosRef.current.x
          const startY = flightPosRef.current.y
          const anim = { t: 0 }

          gsap.killTweensOf(actor)
          gsap.to(anim, {
            t: 1,
            duration: 0.55,
            ease: 'power3.inOut',
            onUpdate: () => {
              const p = anim.t
              const cx = startX + (gutter.x - startX) * p
              const cy = startY + (gutter.y - startY) * p - Math.sin(p * Math.PI) * 18
              flightPosRef.current = { x: cx, y: cy }
              gsap.set(actor, { x: cx, y: cy, scale: 1, opacity: 1, rotation: gutter.leanDeg })
            },
            onComplete: () => {
              flightPosRef.current = { x: gutter.x, y: gutter.y }
              setBubbleCoords({ x: gutter.x, y: gutter.y })
              setBubbleOpen(true)
            },
          })
        }
      }

      const rect = targetEl.getBoundingClientRect()
      const vh = window.innerHeight
      if (rect.top < 84 || rect.bottom > vh - 36) {
        const currentY = window.scrollY
        let targetScrollY = currentY
        if (rect.top < 84) {
          targetScrollY = Math.max(0, currentY + rect.top - 104)
        } else if (rect.bottom > vh - 36) {
          targetScrollY = Math.max(0, currentY + (rect.bottom - (vh - 56)))
        }
        ignoringScrollUntilRef.current = performance.now() + 920
        anchorScrollYRef.current = targetScrollY
        scrollToTarget(targetScrollY, 0.8, 0)
        window.setTimeout(positionAroundTarget, prefersReducedMotion() ? 20 : 520)
      } else {
        positionAroundTarget()
      }
    },
    [clearHighlight, isMobile],
  )

  const startTour = useCallback(() => {
    if (!preloaderReady || isDismissingRef.current) return
    if (activeSectionRef.current) {
      endTour(false)
      return
    }

    const section = detectSectionAtCenter()
    const sectionSteps = getStepsForSection(section)
    if (!sectionSteps.length) return

    activeSectionRef.current = section
    setActiveSection(section)
    setSteps(sectionSteps)
    setStepIndex(0)
    setPaused(false)
    anchorScrollYRef.current = window.scrollY

    focusStep(sectionSteps[0], true)
  }, [endTour, focusStep, preloaderReady])

  const goStep = useCallback(
    (delta: number) => {
      if (!activeSectionRef.current || !steps.length) return
      const nextIdx = stepIndex + delta
      if (nextIdx < 0) return
      if (nextIdx >= steps.length) {
        endTour(false)
        return
      }
      setStepIndex(nextIdx)
      focusStep(steps[nextIdx], false)
    },
    [endTour, focusStep, stepIndex, steps],
  )

  // Auto-advance steps cleanly ("explain thing on auto") unless paused
  useEffect(() => {
    if (!activeSection || !bubbleOpen || paused) return
    const timer = window.setTimeout(() => {
      goStep(1)
    }, AUTO_STEP_MS)
    return () => window.clearTimeout(timer)
  }, [activeSection, bubbleOpen, paused, stepIndex, goStep])

  // Move keyboard focus cleanly when bubble opens on step 0
  useEffect(() => {
    if (bubbleOpen && stepIndex === 0) {
      const id = window.setTimeout(() => {
        pauseBtnRef.current?.focus()
      }, 40)
      return () => window.clearTimeout(id)
    }
  }, [bubbleOpen, stepIndex])

  // Keyboard support: Arrow keys navigate steps, Space pauses, Esc dismisses
  useEffect(() => {
    if (!activeSection) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        endTour(false)
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        goStep(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        goStep(-1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeSection, endTour, goStep])

  // Quietly return if visitor scrolls >1.2 screens away
  useEffect(() => {
    if (!activeSection) return
    const onScroll = () => {
      if (performance.now() < ignoringScrollUntilRef.current) return
      if (Math.abs(window.scrollY - anchorScrollYRef.current) > window.innerHeight * 1.2) {
        endTour(true)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [activeSection, endTour])

  useEffect(() => {
    return () => clearHighlight()
  }, [clearHighlight])

  if (!mounted) return null

  const currentStep = steps[stepIndex]
  const isTourActive = activeSection !== null

  return createPortal(
    <>
      {/* Flying Auva Actor — hidden completely unless Call Auva is active */}
      {!isMobile && !reduced && (
        <div
          ref={flyingActorRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: 78,
            width: TOUR_ACTOR_SIZE,
            height: TOUR_ACTOR_H,
            pointerEvents: 'none',
            transformOrigin: 'top left',
            opacity: flyingVisible ? 1 : 0,
            willChange: 'transform, opacity',
          }}
        >
          <AuvaCharacter mood={tourMood} size={TOUR_ACTOR_SIZE} eyeOffset={eyeOffset} />
        </div>
      )}

      {/* Desktop Auto-Play Explanation Bubble */}
      {isTourActive && currentStep && bubbleOpen && !isMobile && (
        <div
          role="dialog"
          aria-label="Auva section explanation"
          aria-live="polite"
          style={{
            position: 'fixed',
            zIndex: 82,
            left:
              bubbleSide === 'left'
                ? clamp(bubbleCoords.x - 284, 16, window.innerWidth - 292)
                : bubbleSide === 'right'
                  ? clamp(bubbleCoords.x + TOUR_ACTOR_SIZE + 14, 16, window.innerWidth - 292)
                  : clamp(bubbleCoords.x, 16, window.innerWidth - 292),
            top:
              bubbleSide === 'top'
                ? clamp(bubbleCoords.y - 160, 76, window.innerHeight - 175)
                : clamp(bubbleCoords.y - 6, 76, window.innerHeight - 180),
          }}
          className="w-[276px] overflow-hidden rounded-2xl border border-night/15 bg-paper/95 p-4 text-night shadow-[0_18px_46px_rgba(19,13,42,0.16)] backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet tabular-nums">
              {paused ? 'Paused' : 'Auto guide'} &middot; {stepIndex + 1}/{steps.length}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium leading-snug text-night">{currentStep.line}</p>

          {/* Auto-advance progress line */}
          {!paused && !reduced && (
            <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-night/10">
              <div
                key={`${activeSection}-${stepIndex}`}
                className="h-full origin-left bg-violet"
                style={{
                  animation: `auva-step-progress ${AUTO_STEP_MS}ms linear forwards`,
                }}
              />
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-night/10 pt-2.5">
            <div className="flex items-center gap-1.5">
              <button
                ref={pauseBtnRef}
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex min-h-[32px] items-center rounded-full border border-night/15 px-3 py-1 text-xs font-medium text-night transition-colors hover:bg-lilac"
              >
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => goStep(1)}
                className="inline-flex min-h-[32px] items-center rounded-full bg-violet px-3 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                Next &rarr;
              </button>
            </div>
            <button
              type="button"
              onClick={() => endTour(false)}
              className="inline-flex min-h-[32px] items-center rounded-full border border-night/15 px-3 py-1 text-xs font-medium text-night transition-colors hover:bg-lilac"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet */}
      {isTourActive && currentStep && bubbleOpen && isMobile && (
        <div
          role="dialog"
          aria-label="Auva section explanation"
          aria-live="polite"
          className="fixed inset-x-4 bottom-20 z-[82] overflow-hidden rounded-2xl border border-night/15 bg-paper/95 p-4 text-night shadow-[0_18px_46px_rgba(19,13,42,0.18)] backdrop-blur-xl md:hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AuvaCharacter mood={tourMood} size={24} />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet tabular-nums">
                {paused ? 'Paused' : 'Auto'} &middot; {stepIndex + 1}/{steps.length}
              </span>
            </div>
          </div>

          <p className="mt-2 text-sm font-medium leading-snug text-night">{currentStep.line}</p>

          {!paused && !reduced && (
            <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-night/10">
              <div
                key={`mob-${activeSection}-${stepIndex}`}
                className="h-full origin-left bg-violet"
                style={{
                  animation: `auva-step-progress ${AUTO_STEP_MS}ms linear forwards`,
                }}
              />
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-night/10 pt-2.5">
            <div className="flex items-center gap-2">
              <button
                ref={pauseBtnRef}
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex min-h-[36px] items-center rounded-full border border-night/15 px-3.5 py-1 text-xs font-medium text-night"
              >
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => goStep(1)}
                className="inline-flex min-h-[36px] items-center rounded-full bg-violet px-3.5 py-1 text-xs font-semibold text-white"
              >
                Next &rarr;
              </button>
            </div>
            <button
              type="button"
              onClick={() => endTour(false)}
              className="inline-flex min-h-[36px] items-center rounded-full border border-night/15 px-3.5 py-1 text-xs font-medium text-night"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Fixed Call Auva Button — ONLY Auva entry point across the entire site */}
      <div
        className={`fixed bottom-5 right-5 z-[80] transition-opacity duration-300 ${
          preloaderReady ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          ref={pillRef}
          type="button"
          data-tour-target="hero-pill"
          disabled={!preloaderReady}
          onClick={startTour}
          aria-expanded={isTourActive}
          aria-label={isTourActive ? 'Dismiss Auva' : 'Call Auva to explain this section'}
          className="group inline-flex h-[44px] items-center justify-center gap-2.5 rounded-full border border-white/20 bg-night px-4 text-white shadow-[0_12px_32px_rgba(19,13,42,0.22)] transition-colors duration-200 hover:bg-lime hover:text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full transition-transform duration-200 ${
              isTourActive ? 'scale-125 bg-pink' : 'bg-lime group-hover:bg-night'
            }`}
          />
          <span className="text-xs font-semibold tracking-[-0.01em] whitespace-nowrap">
            {isTourActive ? 'Dismiss' : 'Call Auva'}
          </span>
        </button>
      </div>
    </>,
    document.body,
  )
}
