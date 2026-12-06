'use client'

import { useEffect, useState } from 'react'
import CurvedWorkGallery from '@/src/components/ui/CurvedWorkGallery'
import { prefersReducedMotion } from '@/src/lib/motion'
import { PORTFOLIO_ITEMS } from '@/content/portfolio'

// Portfolio is only the curved WebGL gallery: no heading, filters, grid toggle, summary bar or case-study drawer.
export default function PortfolioSection() {
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(mq.matches || prefersReducedMotion())
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <section
      id="portfolio"
      aria-label="Portfolio"
      className="relative bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(40px,5vw,72px)] text-night"
    >
      <div className="mx-auto max-w-[1280px]">
        <CurvedWorkGallery items={PORTFOLIO_ITEMS} viewMode="curve" reduceMotion={reduceMotion} />
      </div>
    </section>
  )
}
