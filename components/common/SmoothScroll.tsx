'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { initLenisSync, scheduleScrollTriggerRefresh } from '@/src/lib/motion'

// Site-wide Lenis: lenis.on('scroll', ScrollTrigger.update), gsap.ticker drives lenis.raf, lagSmoothing(0).
export default function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => initLenisSync(), [])

  // Each page: refresh triggers after fonts, images and late layout changes
  useEffect(() => scheduleScrollTriggerRefresh(), [pathname])

  return null
}
