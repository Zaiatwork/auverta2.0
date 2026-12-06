'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import Lenis from 'lenis'

let registered = false
let lenisInstance: Lenis | null = null
let tickerAttached = false
let tickerCallback: ((time: number) => void) | null = null

export function ensureGsap() {
  if (typeof window === 'undefined') return
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger, Flip)
    // Mobile URL bar resizes the viewport while scrolling; ignore so pinned sections don't jump
    ScrollTrigger.config({ ignoreMobileResize: true })
    registered = true
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function getLenis(): Lenis | null {
  return lenisInstance
}

export function initLenisSync(): () => void {
  if (typeof window === 'undefined') return () => {}
  ensureGsap()

  if (prefersReducedMotion()) {
    return () => {}
  }

  if (lenisInstance) {
    return () => {}
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.4,
  })
  lenisInstance = lenis

  lenis.on('scroll', ScrollTrigger.update)

  if (!tickerAttached) {
    tickerCallback = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)
    tickerAttached = true
  }

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback)
      tickerCallback = null
      tickerAttached = false
    }
    lenis.destroy()
    lenisInstance = null
  }
}

export function scrollToTarget(
  target: string | number | HTMLElement,
  duration = 1.2,
  offset = -24,
) {
  if (typeof window === 'undefined') return
  if (prefersReducedMotion()) {
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' })
    } else {
      const el =
        typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY + offset
        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' })
      }
    }
    return
  }

  if (lenisInstance) {
    lenisInstance.scrollTo(target, { duration, offset })
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
  } else {
    const el =
      typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export function scheduleScrollTriggerRefresh(): () => void {
  if (typeof window === 'undefined') return () => {}
  ensureGsap()

  let cancelled = false
  const refresh = () => {
    if (!cancelled) {
      ScrollTrigger.refresh()
    }
  }

  if (document.fonts?.ready) {
    document.fonts.ready.then(refresh).catch(() => {})
  }

  const onLoad = () => refresh()
  window.addEventListener('load', onLoad, { once: true })

  // Lazy images and late content change the page height after load: refresh once it settles
  let timer = 0
  let lastHeight = document.body.scrollHeight
  const ro = new ResizeObserver(() => {
    const h = document.body.scrollHeight
    if (Math.abs(h - lastHeight) < 2) return
    lastHeight = h
    window.clearTimeout(timer)
    timer = window.setTimeout(refresh, 200)
  })
  ro.observe(document.body)

  return () => {
    cancelled = true
    window.clearTimeout(timer)
    ro.disconnect()
    window.removeEventListener('load', onLoad)
  }
}

export { gsap, ScrollTrigger, Flip }
