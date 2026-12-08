'use client'

import { useEffect, useRef, useState } from 'react'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'
import { LogoMark } from '@/src/components/ui/Logo'

const SESSION_KEY = 'auverta-preloader-seen-v3'
const LETTERS = ['A', 'U', 'V', 'E', 'R', 'T', 'A']
const FAILSAFE_TIMEOUT_MS = 3800

type AuvertaWindow = Window & {
  __auvertaPreloaderLifted?: boolean
  __auvertaHeroRevealed?: boolean
}

export default function Preloader() {
  const [done, setDone] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const logoWrapRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const wordmarkRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ensureGsap()

    const win = window as AuvertaWindow
    const alreadySeen = (() => {
      try {
        return sessionStorage.getItem(SESSION_KEY) === '1'
      } catch {
        return false
      }
    })()

    const emitLift = () => {
      if (win.__auvertaPreloaderLifted) return
      win.__auvertaPreloaderLifted = true
      window.dispatchEvent(new CustomEvent('auverta:preloader-lift'))
      window.dispatchEvent(new CustomEvent('auverta:nav-reveal'))
    }

    const emitHeroReveal = () => {
      if (win.__auvertaHeroRevealed) return
      win.__auvertaHeroRevealed = true
      window.dispatchEvent(new CustomEvent('auverta:hero-reveal'))
    }

    if (prefersReducedMotion() || alreadySeen) {
      emitLift()
      emitHeroReveal()
      if (rootRef.current) {
        rootRef.current.style.display = 'none'
      }
      queueMicrotask(() => setDone(true))
      return
    }

    const blockEvent = (e: Event) => {
      e.preventDefault()
    }
    const blockKeys = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'Space', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) {
        e.preventDefault()
      }
    }
    window.addEventListener('wheel', blockEvent, { passive: false })
    window.addEventListener('touchmove', blockEvent, { passive: false })
    window.addEventListener('keydown', blockKeys)

    let released = false
    const releaseScroll = () => {
      if (released) return
      released = true
      window.removeEventListener('wheel', blockEvent)
      window.removeEventListener('touchmove', blockEvent)
      window.removeEventListener('keydown', blockKeys)
    }

    const root = rootRef.current
    const overlay = overlayRef.current
    const logoWrap = logoWrapRef.current
    const mark = markRef.current
    const wordmark = wordmarkRef.current
    const progressBar = progressBarRef.current

    if (!root || !overlay || !logoWrap || !mark || !wordmark) {
      releaseScroll()
      emitLift()
      emitHeroReveal()
      queueMicrotask(() => setDone(true))
      return
    }

    let completed = false
    let failsafeTimer: number | null = null

    const finishPreloader = () => {
      if (completed) return
      completed = true
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer)
        failsafeTimer = null
      }
      emitLift()
      emitHeroReveal()
      try {
        sessionStorage.setItem(SESSION_KEY, '1')
      } catch {
        // ignore storage errors
      }
      releaseScroll()
      setDone(true)
    }

    failsafeTimer = window.setTimeout(() => {
      if (completed) return
      emitLift()
      emitHeroReveal()
      gsap.killTweensOf([overlay, logoWrap, mark])
      gsap.to(logoWrap, { opacity: 0, duration: 0.2, ease: 'power2.out' })
      gsap.to(overlay, {
        yPercent: 100,
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: finishPreloader,
      })
    }, FAILSAFE_TIMEOUT_MS)

    const ctx = gsap.context(() => {
      const letters = wordmark.querySelectorAll<HTMLElement>('[data-letter]')

      gsap.set(mark, { scale: 0.55, opacity: 0, rotate: -8 })
      gsap.set(letters, { yPercent: 115, opacity: 0 })
      if (progressBar) {
        gsap.set(progressBar, { scaleX: 0, opacity: 0.9 })
      }

      const tl = gsap.timeline({
        onComplete: finishPreloader,
      })

      // 1) Lime N mark arrives crisply on Night darkroom
      tl.to(mark, {
        scale: 1,
        opacity: 1,
        rotate: 0,
        duration: 0.68,
        ease: 'power3.out',
      })

      // 2) Wordmark AUVERTA rises smoothly letter-by-letter while lime hairline fills underneath
      tl.to(
        letters,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.04,
          ease: 'power3.out',
        },
        '-=0.36',
      )

      if (progressBar) {
        tl.to(
          progressBar,
          {
            scaleX: 1,
            duration: 0.8,
            ease: 'power2.inOut',
          },
          0.08,
        )
        tl.to(
          progressBar,
          {
            opacity: 0,
            duration: 0.2,
            ease: 'power2.out',
          },
          '+=0.05',
        )
      }

      // 3) Brief settled hold so visitor clearly reads the completed mark + wordmark
      tl.to({}, { duration: 0.2 })

      // 4) Smooth sub-pixel flight to Header logo spot as dark curtain sweeps cleanly downward, exposing Paper + Header at the top first
      tl.addLabel('flipStart')
      tl.add(() => {
        try {
          const targetLogo = document.querySelector<HTMLElement>('[data-header-logo-target]')
          const targetMark = targetLogo?.querySelector<HTMLElement>('[data-logo-mark]')
          const curMarkRect = mark.getBoundingClientRect()
          const targetMarkRect = (targetMark ?? targetLogo)?.getBoundingClientRect()

          if (targetMarkRect && curMarkRect.width > 0 && targetMarkRect.width > 0) {
            // Header logo stays hidden until the flying logo lands on it (fade-out at flipStart+0.75), so only one shows
            gsap.fromTo(targetLogo, { opacity: 0 }, { opacity: 1, duration: 0.2, delay: 0.75, ease: 'power2.out' })

            const targetScale = targetMarkRect.height / curMarkRect.height
            const curWrapRect = logoWrap.getBoundingClientRect()

            const curMarkCenterX = curMarkRect.left + curMarkRect.width / 2
            const curMarkCenterY = curMarkRect.top + curMarkRect.height / 2
            const targetMarkCenterX = targetMarkRect.left + targetMarkRect.width / 2
            const targetMarkCenterY = targetMarkRect.top + targetMarkRect.height / 2

            const originX = curMarkCenterX - curWrapRect.left
            const originY = curMarkCenterY - curWrapRect.top

            gsap.set(logoWrap, {
              transformOrigin: `${originX}px ${originY}px`,
            })

            gsap.to(logoWrap, {
              x: targetMarkCenterX - curMarkCenterX,
              y: targetMarkCenterY - curMarkCenterY,
              scale: targetScale,
              duration: 0.82,
              ease: 'power3.inOut',
            })

            // Lime mark lands as the header's Night mark, so the handoff has no colour jump
            gsap.to(mark.querySelectorAll('path'), { fill: '#130d2a', duration: 0.5, delay: 0.3, ease: 'power2.inOut' })

            // Wordmark shifts crisply from white -> dark Night ink once its top path rises into exposed light Paper
            gsap.to(wordmark, {
              color: '#130d2a',
              duration: 0.3,
              delay: 0.24,
              ease: 'power2.inOut',
            })
          }
        } catch {
          // Graceful fallback: overlay wipes cleanly
        }
      }, 'flipStart')

      // Reveal Hero and Header right as the dark curtain begins sweeping downward away from top bar
      tl.call(emitHeroReveal, undefined, 'flipStart+=0.15')
      tl.call(emitLift, undefined, 'flipStart+=0.42')
      tl.to(
        overlay,
        {
          yPercent: 100,
          duration: 0.78,
          ease: 'power3.inOut',
        },
        'flipStart+=0.12',
      )

      // Fade flying lockup out seamlessly onto Header's settled Logo
      tl.to(
        logoWrap,
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.out',
        },
        'flipStart+=0.75',
      )
    }, root)

    const skipNow = () => {
      if (completed) return
      ctx.revert()
      emitLift()
      emitHeroReveal()
      gsap.to('[data-header-logo-target]', { opacity: 1, duration: 0.2, overwrite: true })
      gsap.to(logoWrap, { opacity: 0, duration: 0.2, ease: 'power2.out' })
      gsap.to(overlay, {
        yPercent: 100,
        duration: 0.4,
        ease: 'power3.inOut',
        onComplete: finishPreloader,
      })
    }

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skipNow()
    }
    overlay.addEventListener('click', skipNow)
    window.addEventListener('keydown', onEsc)

    return () => {
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer)
      }
      overlay.removeEventListener('click', skipNow)
      window.removeEventListener('keydown', onEsc)
      releaseScroll()
      ctx.revert()
    }
  }, [])

  if (done) return null

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center"
    >
      {/* Night curtain wipe layer */}
      <div
        ref={overlayRef}
        className="pointer-events-auto absolute inset-0 bg-night"
      />

      {/* Centered lockup proportional to Header's Logo (h-5 w-6 + gap-2.5 + text-[17px]) */}
      <div
        ref={logoWrapRef}
        className="relative z-[110] flex flex-col items-center"
      >
        <div className="flex items-center gap-[22px] select-none">
          <div
            ref={markRef}
            className="flex items-center justify-center"
            style={{
              filter: 'drop-shadow(0 0 22px rgba(186, 255, 0, 0.36))',
            }}
          >
            <LogoMark className="h-[44px] w-[52px] sm:h-[48px] sm:w-[58px]" color="#baff00" />
          </div>
          <div
            ref={wordmarkRef}
            style={{ color: '#ffffff' }}
            className="flex items-center overflow-hidden font-display text-[37px] font-extrabold leading-none tracking-[-0.04em] uppercase sm:text-[41px]"
          >
            {LETTERS.map((ch, idx) => (
              <span key={idx} className="inline-block overflow-hidden">
                <span data-letter className="inline-block will-change-transform">
                  {ch}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Minimal lime progress hairline beneath the building mark */}
        <div className="mt-5 h-[2px] w-28 overflow-hidden rounded-full bg-white/12">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-lime"
          />
        </div>
      </div>
    </div>
  )
}
