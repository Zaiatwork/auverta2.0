'use client'

import { useLayoutEffect, useRef } from 'react'
import LogoMark, { LOGO_BOX } from '@/components/hero/LogoMark'

// Logo phase at the end of VideoPreloader. The real logo fades in at the centre (icon, then wordmark), holds,
// then flies onto the header logo's measured rect (transform only) while cross-fading from the light tone
// (lime/white, like the video) to the header's ink tone. onFly: preloader background starts fading. onLand: hand over.
// Rendered on the client only (after the video), so reading window during setup is safe.
export default function LogoFlight({ onFly, onLand }: { onFly: () => void; onLand: () => void }) {
  const mark = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const m = mark.current
    if (!m) return
    const css = getComputedStyle(document.documentElement)
    // token → ms; the CSS build may rewrite 600ms as .6s, so honour the unit
    const ms = (v: string) => { const s = css.getPropertyValue(v).trim(); const n = parseFloat(s) || 0; return s.endsWith('ms') ? n : n * 1000 }
    const flight = ms('--duration-logo-flight')

    // centre pose, before first paint: as big as the logo in the video (about 48% of the cover-scaled frame)
    // but never wider than the screen minus 24 px each side
    const w = document.documentElement.clientWidth, h = innerHeight
    const s = Math.min((w - 48) / LOGO_BOX.w, (0.479 * Math.max(w, (h * 16) / 9)) / LOGO_BOX.w)
    m.style.transform = `translate(${w / 2 - (LOGO_BOX.w * s) / 2}px, ${h / 2 - (LOGO_BOX.h * s) / 2}px) scale(${s})`

    let landed = false
    let safety = 0
    const land = () => { if (!landed) { landed = true; onLand() } }
    // target = header logo rect, measured live; resize or scroll during the flight re-aims the transition
    const aim = () => {
      const t = document.querySelector('[data-header-logo]')?.getBoundingClientRect()
      if (t) m.style.transform = `translate(${t.left}px, ${t.top}px) scale(${t.width / LOGO_BOX.w})`
      else m.style.opacity = '0' // page without a header logo: just fade out
      clearTimeout(safety)
      safety = window.setTimeout(land, flight + 150)
    }
    const onEnd = (e: TransitionEvent) => { if (e.target === m && (e.propertyName === 'transform' || e.propertyName === 'opacity')) land() }
    const fly = () => {
      m.dataset.flying = '' // CSS: transform/opacity transitions on, light layer fades out, ink layer fades in
      onFly()
      aim()
      addEventListener('resize', aim)
      addEventListener('scroll', aim, { passive: true })
    }
    m.addEventListener('transitionend', onEnd)
    const start = window.setTimeout(fly, ms('--duration-logo-appear') + ms('--duration-logo-hold'))
    // whatever happens (tab hidden, transitions skipped), never stay longer than the whole phase plus a margin
    const cap = window.setTimeout(land, ms('--duration-logo-appear') + ms('--duration-logo-hold') + flight + 400)
    return () => {
      clearTimeout(start); clearTimeout(safety); clearTimeout(cap)
      m.removeEventListener('transitionend', onEnd)
      removeEventListener('resize', aim)
      removeEventListener('scroll', aim)
    }
  }, [onFly, onLand])

  return (
    <div ref={mark} className="logo-flight fixed left-0 top-0 h-[30.773px] w-[190px] origin-top-left">
      <div data-tone="light" className="absolute inset-0"><LogoMark tone="light" /></div>
      <div data-tone="ink" className="absolute inset-0 opacity-0"><LogoMark /></div>
    </div>
  )
}
