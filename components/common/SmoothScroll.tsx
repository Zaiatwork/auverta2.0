'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { setLenis } from '@/lib/lenis'

// Lenis smooth wheel scrolling, driven by GSAP's ticker so ScrollTrigger scrubs stay in sync (the premotio-style glide).
// Anchors still jump instantly: #super-powers, #flow, #contact must land past the pinned sections, not crawl through them.
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: { immediate: true } })
    const raf = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    setLenis(lenis)

    // paused while the intro video plays (html[data-preloader="on"]); VideoPreloader blocks native scrolling the same way
    const html = document.documentElement
    const sync = () => (html.dataset.preloader === 'on' ? lenis.stop() : lenis.start())
    const mo = new MutationObserver(sync)
    mo.observe(html, { attributes: true, attributeFilter: ['data-preloader'] })
    sync()

    return () => {
      mo.disconnect()
      gsap.ticker.remove(raf)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  return null
}
