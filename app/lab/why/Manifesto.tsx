'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { HEAD, STATEMENT, ACCENT, SERVICES, reduced, progressOf } from './copy'

// Concept A (MotionSites "Orvante Agency" manifesto): a night section; the statement's words fill from dim to white in
// reading order as you scroll (3-word soft edge), then the four services sit in a bordered panel as the proof.
const WORDS = STATEMENT.split(' ')

export default function Manifesto() {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const st = stage.current!, spans = [...st.querySelectorAll('[data-w]')] as HTMLElement[]
    if (reduced()) { spans.forEach((s) => (s.style.opacity = '1')); return }
    let raf = 0
    const tick = () => {
      const p = progressOf(st, 0.8, 0.12) * (WORDS.length + 3)
      spans.forEach((s, i) => (s.style.opacity = String(0.22 + 0.78 * Math.min(1, Math.max(0, (p - i) / 3)))))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section className="bg-night px-layout py-section text-white">
      <p className="text-nav font-medium text-white/50">Why us</p>
      <h2 className="mt-s2 font-headline text-headline leading-headline-display uppercase">{HEAD[0]}</h2>
      <div ref={stage} className="mx-auto mt-s16 min-h-[70vh] max-w-[22ch] text-center text-[clamp(2rem,4.4vw,4rem)] font-medium leading-[1.2] tracking-[-0.03em]">
        {WORDS.map((w, i) => (
          <span key={i} data-w className={`inline-block opacity-20 ${ACCENT.includes(w.replace(/\W/g, '').toLowerCase()) ? 'text-lime' : ''}`}>{w}&nbsp;</span>
        ))}
        <p className="mt-s8 text-caption tracking-normal text-white/60">{HEAD[1]}. <span className="text-white/35">{HEAD[2]}.</span></p>
      </div>
      <div className="mt-s12 grid gap-s2 rounded-card border border-white/20 p-s2 md:grid-cols-4">
        {SERVICES.map((s) => (
          <Link key={s.href} href={s.href} className="group relative block aspect-[3/4] overflow-hidden rounded-tile bg-white/5 transition-transform duration-300 hover:-translate-y-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.img} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 p-s3 pt-s12 font-headline text-feature uppercase">{s.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
