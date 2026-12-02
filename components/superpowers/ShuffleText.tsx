'use client'

import { useEffect, useRef } from 'react'

// Heading letters shuffle and settle left to right (premotio's opening).
// Runs once, when the heading is first on screen. Reduced motion or no JS: the plain text is already there.
const STEP_MS = 45 // one letter settles every STEP_MS
const SWAP_MS = 70 // how often the unsettled letters change

export default function ShuffleText({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const spans = [...el.querySelectorAll<HTMLSpanElement>('[data-ch]')]
    const final = spans.map((s) => s.textContent ?? '')
    const pool = final.filter((c) => c.trim())
    let raf = 0, start = 0

    const tick = (t: number) => {
      start ||= t
      const done = Math.floor((t - start) / STEP_MS)
      spans.forEach((s, i) => {
        if (!final[i].trim()) return
        // no tint: the heading is under mix-blend-mode: difference, where any colour shows as its inverse
        s.textContent = i < done ? final[i] : pool[(i * 7 + Math.floor(t / SWAP_MS)) % pool.length]
      })
      if (done <= spans.length) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  return (
    <span ref={ref} aria-hidden>
      {lines.map((line, k) => (
        <span key={k} className="block">
          {[...line].map((c, i) => <span key={i} data-ch>{c}</span>)}
        </span>
      ))}
    </span>
  )
}
