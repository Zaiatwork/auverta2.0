'use client'

import { useEffect, useRef, useState } from 'react'
import CurvedWorkGallery from '@/src/components/ui/CurvedWorkGallery'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'
import { PORTFOLIO_FLAG, PORTFOLIO_ITEMS } from '@/content/portfolio'

// Open curved strip on paper with a caption for the centre card.
export default function PortfolioSection() {
  const [reduceMotion, setReduceMotion] = useState(false)
  const [active, setActive] = useState(0)
  const captionRef = useRef<HTMLDivElement>(null)
  const item = PORTFOLIO_ITEMS[active]

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(mq.matches || prefersReducedMotion())
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Caption writes in whenever the centre card changes
  useEffect(() => {
    const el = captionRef.current
    if (!el || prefersReducedMotion()) return
    ensureGsap()
    gsap.fromTo(el.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out', overwrite: true })
  }, [active])

  return (
    <section id="portfolio" aria-label="Portfolio" className="relative bg-paper pb-[clamp(16px,3vw,40px)] text-night">
      <div>
        <CurvedWorkGallery items={PORTFOLIO_ITEMS} viewMode="curve" reduceMotion={reduceMotion} onActiveChange={setActive}>
          <div ref={captionRef} className="pointer-events-none absolute inset-x-0 bottom-[7%] flex flex-col items-center gap-1 px-5 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-violet">
              {item.index} / {item.discipline} · {item.year}
            </p>
            <p className="font-display text-[clamp(20px,2vw,30px)] font-semibold leading-tight">{item.title}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-night/45">{PORTFOLIO_FLAG}</p>
          </div>
        </CurvedWorkGallery>
      </div>
    </section>
  )
}
