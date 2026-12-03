'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { HERO } from '@/content/hero'
import { SHOTS, AUVA, reduced } from './media'

// Concept C (from MotionSites "3D Jack"): giant title, Auva in the middle leaning toward the cursor like a magnet,
// work tiles floating around at different depths (they bob, and drift against the pointer).
const TILES = [
  { x: 6, y: 18, r: -8, z: 0.9 }, { x: 80, y: 12, r: 7, z: 0.6 }, { x: 4, y: 64, r: 6, z: 0.5 },
  { x: 84, y: 60, r: -6, z: 1 }, { x: 22, y: 74, r: -3, z: 0.7 }, { x: 66, y: 76, r: 4, z: 0.4 },
]

export default function MagnetAuva() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (reduced()) return
    const r = root.current!, auva = r.querySelector('[data-auva]') as HTMLElement
    const tiles = [...r.querySelectorAll('[data-tile]')] as HTMLElement[]
    const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
    let raf = 0
    const move = (e: PointerEvent) => { const b = r.getBoundingClientRect(); target.x = (e.clientX - b.left) / b.width - 0.5; target.y = (e.clientY - b.top) / b.height - 0.5 }
    const frame = (now: number) => {
      cur.x += (target.x - cur.x) * 0.08; cur.y += (target.y - cur.y) * 0.08
      auva.style.transform = `translate(${cur.x * 60}px, ${cur.y * 40}px) rotate(${cur.x * 14}deg)`
      tiles.forEach((t, i) => {
        const z = TILES[i].z, bob = Math.sin(now / 900 + i * 1.7) * 8
        t.style.transform = `translate(${-cur.x * 70 * z}px, ${-cur.y * 50 * z + bob}px) rotate(${TILES[i].r + cur.x * 6 * z}deg)`
      })
      raf = requestAnimationFrame(frame)
    }
    r.addEventListener('pointermove', move); raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); r.removeEventListener('pointermove', move) }
  }, [])

  return (
    <section ref={root} className="relative flex h-svh min-h-[640px] flex-col items-center justify-center overflow-hidden bg-white text-night">
      {TILES.map((t, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} data-tile src={SHOTS[i]} alt="" aria-hidden className={`absolute w-[clamp(90px,13vw,200px)] ${i === 2 || i === 3 ? 'hidden md:block' : ''} rounded-tile object-cover shadow-card aspect-[4/5]`} style={{ left: `${t.x}%`, top: `${t.y}%`, transform: `rotate(${t.r}deg)` }} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-auva src={AUVA} alt="Auva, the Auverta mascot" className="relative z-10 -mb-[2vw] w-[clamp(110px,12vw,180px)]" />
      <h1 className="relative z-10 text-center font-headline text-[clamp(4rem,11vw,11rem)] leading-headline-display uppercase text-violet">
        {HERO.title.map((l) => <span key={l} className="block">{l}</span>)}
      </h1>
      <p className="relative z-10 mt-s4 max-w-[36ch] px-layout text-center text-caption">{HERO.sub}</p>
      <Link href={HERO.primary.href} className="relative z-10 mt-s4 inline-flex h-btn-lg-h items-center rounded-pill bg-lime px-btn-lg-x text-link font-medium text-night transition-colors hover:bg-violet hover:text-white">{HERO.primary.label}</Link>
    </section>
  )
}
