'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { HERO } from '@/content/hero'
import { SHOTS, reduced } from './media'

// Concept A (from MotionSites "Reelmark"): headline over a curved, endlessly drifting row of work cards.
// Edge cards grow taller and lean like the inside of a cylinder; drag to fling, it coasts and resumes.
const N = SHOTS.length

export default function ReelArc() {
  const band = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = band.current!
    const cards = [...el.children] as HTMLElement[]
    let offset = 0, vel = 0, drag: { x: number; o: number } | null = null, last = performance.now(), raf = 0
    const still = reduced()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const W = el.clientWidth, u = Math.max(W, 900) / 1440, c = W / 2, half = 706 * u, pitch = 196 * u, loop = N * pitch
      if (!drag && !still) { offset -= (50 * u + vel) * dt; vel *= Math.pow(0.05, dt) }
      cards.forEach((card, i) => {
        const t = ((((i * pitch + offset) % loop) + loop) % loop) - loop / 2
        const x = c + t * (1 + 0.083 * (t / half) ** 2)
        const d = Math.min(1.4, Math.abs(x - c) / half)
        const w = (170 + 48 * d * d) * u
        const hOf = (ex: number) => (280 + 92 * Math.min(1.4, Math.abs(ex - c) / half) ** 2.6) * u
        const hl = hOf(x - w / 2), hr = hOf(x + w / 2), H = Math.max(hl, hr)
        card.style.cssText = `left:${x - w / 2}px;width:${w}px;height:${H}px;top:calc(50% - ${H / 2 + 12 * d * d * u}px);` +
          `clip-path:polygon(0 ${(H - hl) / 2}px, ${w}px ${(H - hr) / 2}px, ${w}px ${(H + hr) / 2}px, 0 ${(H + hl) / 2}px)`
      })
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const down = (e: PointerEvent) => { drag = { x: e.clientX, o: offset }; vel = 0; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => { if (!drag) return; const o = drag.o + e.clientX - drag.x; vel = -(o - offset) * 30; offset = o }
    const up = () => { drag = null }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up)
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up) }
  }, [])

  return (
    <section className="relative flex h-svh min-h-[640px] flex-col items-center overflow-hidden bg-white pt-[14vh] text-night">
      <h1 className="text-center font-headline text-headline leading-headline-display uppercase text-violet">
        {HERO.title.slice(0, 2).join(' ')}<br />{HERO.title[2]}
      </h1>
      <p className="mt-s3 max-w-[52ch] px-layout text-center text-caption text-night/70">{HERO.sub}</p>
      <div ref={band} aria-hidden className="relative mt-s4 w-full flex-1 cursor-grab touch-pan-y select-none active:cursor-grabbing">
        {SHOTS.map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <div key={src} className="absolute overflow-hidden bg-fog"><img src={src} alt="" draggable={false} className="size-full object-cover" /></div>
        ))}
      </div>
      <Link href={HERO.primary.href} className="mb-[6vh] inline-flex h-btn-lg-h items-center rounded-pill bg-violet px-btn-lg-x text-link font-medium text-white outline-offset-4 outline-dashed outline-2 outline-violet/40 transition-colors hover:bg-night">
        {HERO.primary.label}
      </Link>
    </section>
  )
}
