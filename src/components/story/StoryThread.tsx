'use client'

import { useEffect, useRef, useState } from 'react'
import { HOME_CHAPTERS } from '@/content/chapters'
import { ensureGsap, ScrollTrigger, scrollToTarget } from '@/src/lib/motion'

// Chapter thread: a lime line in the left gutter fills with page scroll; each section is a dot placed
// at its real position in the page and lights up when the thread reaches it. Desktop only (no gutter on mobile).
const MIN_GAP = 0.045 // fraction of rail height between dots on screen
export default function StoryThread() {
  const fillRef = useRef<HTMLSpanElement>(null)
  const marksRef = useRef<number[]>([])
  const [marks, setMarks] = useState<number[]>([])
  const [reached, setReached] = useState(0)

  useEffect(() => {
    ensureGsap()

    const litCount = (progress: number) => marksRef.current.filter((m) => progress >= m - 0.001).length

    // Where each chapter starts, as page progress: reached when its top hits the viewport centre.
    // Re-measured after every ScrollTrigger refresh so pinned sections' extra length is included.
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const next = HOME_CHAPTERS.map((c) => {
        const el = document.querySelector<HTMLElement>(c.target)
        if (!el || max <= 0) return 0
        const top = el.getBoundingClientRect().top + window.scrollY
        return Math.min(1, Math.max(0, (top - window.innerHeight * 0.5) / max))
      })
      marksRef.current = next
      // On-screen spacing only: keep dots >= MIN_GAP apart so short chapters stay clickable
      setMarks(next.reduce<number[]>((acc, m, i) => [...acc, i ? Math.max(m, acc[i - 1] + MIN_GAP) : m], []))
      setReached(litCount(st.progress))
    }

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (fillRef.current) fillRef.current.style.transform = `scaleY(${self.progress.toFixed(4)})`
        setReached(litCount(self.progress))
      },
    })
    if (fillRef.current) fillRef.current.style.transform = `scaleY(${st.progress.toFixed(4)})`

    ScrollTrigger.addEventListener('refresh', measure)
    measure()
    return () => {
      ScrollTrigger.removeEventListener('refresh', measure)
      st.kill()
    }
  }, [])

  return (
    <nav
      aria-label="Page chapters"
      className="pointer-events-none fixed bottom-8 left-[clamp(10px,1.4vw,24px)] top-24 z-40 hidden w-6 lg:block"
    >
      <span aria-hidden="true" className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-night/12" />
      <span
        ref={fillRef}
        aria-hidden="true"
        // Start scale set inline: a Tailwind scale-y-* class would multiply with the scrubbed transform
        style={{ transform: 'scaleY(0)' }}
        className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 origin-top rounded-full bg-lime shadow-[0_0_0_1px_rgba(19,13,42,0.16)]"
      />

      {marks.length > 0 && (
        <ol>
          {HOME_CHAPTERS.map((c, i) => {
            const lit = i < reached
            const current = i === reached - 1
            const num = String(i + 1).padStart(2, '0')
            return (
              <li key={c.target} className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: `${marks[i] * 100}%` }}>
                <button
                  type="button"
                  onClick={() => scrollToTarget(c.target, 1.25, 0)}
                  aria-label={`Chapter ${num}: ${c.label}`}
                  aria-current={current ? 'step' : undefined}
                  className="group pointer-events-auto relative flex h-7 w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                >
                  {/* Dot: paper base, lime fill fades in once reached; current one grows */}
                  <span
                    aria-hidden="true"
                    className={`relative block h-2.5 w-2.5 rounded-full border bg-paper transition-transform duration-300 ease-out motion-reduce:transition-none ${
                      current ? 'scale-[1.45] border-night/45' : lit ? 'scale-100 border-night/35' : 'scale-75 border-night/25'
                    }`}
                  >
                    <span
                      className={`absolute inset-0 rounded-full bg-lime transition-opacity duration-300 motion-reduce:transition-none ${lit ? 'opacity-100' : 'opacity-0'}`}
                    />
                  </span>
                  {/* Label on hover / keyboard focus */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-8 top-1/2 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-full bg-night px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  >
                    <span className="text-lime">{num}</span> {c.label}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </nav>
  )
}
