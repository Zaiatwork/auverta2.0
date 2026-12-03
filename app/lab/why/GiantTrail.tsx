'use client'
import { useEffect, useRef } from 'react'
import { HEAD, STATEMENT, ACCENT, SERVICES, reduced, progressOf } from './copy'

// Concept C (MotionSites "giant display type" + "cursor image trail"): ONE ROOF / ZERO JUGGLING edge to edge;
// moving the pointer over them sprays the service images, which pop, drift and fade. The statement reads in below.
const WORDS = STATEMENT.split(' ')

export default function GiantTrail() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const r = root.current!, still = reduced()
    const spans = [...r.querySelectorAll('[data-w]')] as HTMLElement[]
    let n = 0, last = { x: -999, y: -999 }, raf = 0
    const move = (e: PointerEvent) => {
      if (still || e.pointerType === 'touch') return
      const b = r.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
      if (Math.hypot(x - last.x, y - last.y) < 90) return
      last = { x, y }
      const img = document.createElement('img')
      img.src = SERVICES[n++ % SERVICES.length].img; img.alt = ''
      img.className = 'pointer-events-none absolute z-10 w-[clamp(120px,14vw,220px)] aspect-[4/5] rounded-tile object-cover shadow-card'
      img.style.left = `${x}px`; img.style.top = `${y}px`
      r.appendChild(img)
      img.animate([
        { transform: 'translate(-50%,-50%) scale(0.4) rotate(-6deg)', opacity: 0 },
        { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1, offset: 0.2 },
        { transform: 'translate(-50%,-40%) scale(0.96) rotate(2deg)', opacity: 1, offset: 0.7 },
        { transform: 'translate(-50%,-30%) scale(0.9) rotate(3deg)', opacity: 0 },
      ], { duration: 1400, easing: 'cubic-bezier(.16,1,.3,1)' }).finished.then(() => img.remove())
    }
    const tick = () => {
      const p = still ? 99 : progressOf(spans[0].parentElement!, 0.95, 0.4) * (WORDS.length + 3)
      spans.forEach((s, i) => (s.style.opacity = String(0.15 + 0.85 * Math.min(1, Math.max(0, (p - i) / 3)))))
      raf = requestAnimationFrame(tick)
    }
    r.addEventListener('pointermove', move); raf = requestAnimationFrame(tick)
    return () => { r.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden bg-fog py-section text-night">
      <p className="px-layout text-nav font-medium text-night/60">Why us · {HEAD[0]}</p>
      <h2 aria-label={`${HEAD[1]}, ${HEAD[2]}`} className="mt-s4 select-none font-headline uppercase leading-[0.84] text-violet">
        <span aria-hidden className="block px-layout text-[23vw]">{HEAD[1]}</span>
        <span aria-hidden className="mt-[3vw] block whitespace-nowrap pr-layout text-right text-[13.5vw] text-night">{HEAD[2]}</span>
      </h2>
      <p className="mx-auto mt-s12 max-w-[24ch] px-layout text-center text-statement font-medium leading-[1.1]">
        {WORDS.map((w, i) => (
          <span key={i} data-w className={`inline-block opacity-15 ${ACCENT.includes(w.replace(/\W/g, '').toLowerCase()) ? 'text-violet' : ''}`}>{w}&nbsp;</span>
        ))}
      </p>
      <p className="mt-s6 text-center text-nav text-night/50">Move your mouse over the words</p>
    </section>
  )
}
