'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { HEAD, STATEMENT, SERVICES, reduced } from './copy'

// Concept B (MotionSites "sticky stacking cards"): the heading stays pinned on the left while the four services
// arrive one by one on the right; each card sticks and the ones under it shrink and dim, like a deck being dealt.
export default function StackCards() {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (reduced()) return
    const cards = [...list.current!.children] as HTMLElement[]
    let raf = 0
    const tick = () => {
      cards.forEach((c, i) => {
        const next = cards[i + 1]
        // how far the next card has climbed over this one (0..1)
        const cover = next ? Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight)) : 0
        const inner = c.firstElementChild as HTMLElement
        inner.style.transform = `scale(${1 - cover * 0.08})`
        inner.style.filter = `brightness(${1 - cover * 0.35})`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section className="bg-white px-layout py-section text-night">
      <div className="grid gap-s8 md:grid-cols-[1fr_1.2fr]">
        <div className="md:sticky md:top-[18vh] md:self-start">
          <p className="text-nav font-medium text-night/60">Why us</p>
          <h2 className="mt-s2 font-headline text-headline leading-headline-display uppercase text-violet">
            {HEAD.slice(1).map((l) => <span key={l} className="block">{l}</span>)}
          </h2>
          <p className="mt-s4 max-w-[30ch] text-statement font-medium leading-[1.1]">{STATEMENT}</p>
        </div>
        <ol ref={list} className="grid gap-[8vh] pb-[10vh]">
          {SERVICES.map((s, i) => (
            <li key={s.href} className="sticky" style={{ top: `calc(14vh + ${i * 2.2}rem)` }}>
              <Link href={s.href} className="block origin-top overflow-hidden rounded-card bg-night text-white shadow-card transition-[filter]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.img} alt="" className="aspect-[16/9] w-full object-cover" />
                <span className="flex items-baseline gap-s3 p-s4">
                  <span className="rounded-pill border border-white/30 px-chip-x py-chip-y text-nav tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-headline text-feature uppercase">{s.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
