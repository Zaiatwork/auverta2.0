'use client'
// Hero title "Letter drop": letters fall and bounce into place, Auva lands on the title and squashes.
// Hover a letter to wobble it; click Auva to shake the title. Reduced motion: static title, happy Auva.
import { useRef, useState } from 'react'
import Image from 'next/image'
import { gsap, useGSAP } from '@/lib/gsap'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
type Mood = 'happy' | 'excited' | 'surprised' | 'thinking'

function Line({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <span aria-hidden className="block">
      {words.map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {[...word].map((ch, i) => <span key={i} data-l className="inline-block">{ch}</span>)}
          {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </span>
  )
}

export default function LetterDrop({ lines }: { lines: string[] }) {
  const root = useRef<HTMLDivElement>(null)
  const [mood, setMood] = useState<Mood>('happy')

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ paused: true, onStart: () => setMood('surprised') })
        .from('[data-l]', { y: () => -window.innerHeight, rotate: () => gsap.utils.random(-90, 90), duration: 1.1, ease: 'bounce.out', stagger: { each: 0.03, from: 'random' } })
        .from('[data-auva]', { y: () => -window.innerHeight, duration: 0.7, ease: 'power2.in' }, '-=0.3')
        .to('[data-auva]', { scaleY: 0.7, scaleX: 1.2, duration: 0.12, transformOrigin: '50% 100%' })
        .to('[data-auva]', { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1,.4)', onStart: () => setMood('excited') })
        .call(() => setMood('happy'), [], '+=1.5')

      // wait for the intro video curtain (html[data-preloader="on"]) so the drop is seen
      const html = document.documentElement
      if (html.dataset.preloader !== 'on') { tl.play(); return }
      const mo = new MutationObserver(() => { if (html.dataset.preloader !== 'on') { mo.disconnect(); tl.play() } })
      mo.observe(html, { attributes: true, attributeFilter: ['data-preloader'] })
      return () => mo.disconnect()
    })
  }, { scope: root })

  const motionOk = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
  const wobble = contextSafe((e: React.PointerEvent) => {
    const t = (e.target as HTMLElement).closest('[data-l]')
    if (t && motionOk()) gsap.fromTo(t, { rotate: gsap.utils.random(-25, 25) }, { rotate: 0, duration: 1, ease: 'elastic.out(1.2,.3)', overwrite: 'auto' })
  })
  const shake = contextSafe(() => {
    setMood('thinking')
    if (motionOk()) gsap.fromTo('[data-l]', { x: () => gsap.utils.random(-12, 12) }, { x: 0, duration: 0.8, ease: 'elastic.out(1,.3)', onComplete: () => setMood('happy') })
    else setTimeout(() => setMood('happy'), 800)
  })

  return (
    <div ref={root} className="flex flex-col items-center">
      <button type="button" onClick={shake} aria-label="Auva: shake the title" data-auva className="relative z-10 -mb-[1.2vw] w-[min(24vw,160px)] cursor-pointer rounded-pill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
        <Image src={`${BASE}/auva/auva-${mood}.svg`} alt="" width={436} height={391} unoptimized priority draggable={false} className="h-auto w-full select-none" />
      </button>
      <h1 aria-label={lines.join(' ')} onPointerOver={wobble} className="px-layout text-center font-headline text-headline leading-headline-display uppercase text-violet">
        {lines.map((l) => <Line key={l} text={l} />)}
      </h1>
    </div>
  )
}
