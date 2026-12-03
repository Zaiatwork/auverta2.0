'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { HERO } from '@/content/hero'
import { SHOTS, reduced } from './media'

// Concept B (from MotionSites "Wild Pill"): a hairline between GRO and WTH opens into a slit, a circle, then a wide pill
// that pushes the halves apart and shows the work (service images cross-fading). Click the button to replay.
const PICKS = SHOTS.slice(0, 5)

export default function PillWord() {
  const root = useRef<HTMLElement>(null)
  const [shot, setShot] = useState(0)
  const play = (dir: 'normal' | 'reverse' = 'normal') => {
    const r = root.current!; const q = (s: string) => r.querySelector(s) as HTMLElement
    const wide = innerWidth >= 768, fw = wide ? 3.2 : 1.1, o = { duration: 2100, fill: 'both' as const, direction: dir }
    const anims = [
      q('[data-pill]').animate([
        { width: '0.012em', clipPath: 'inset(50% 0 round 999px)', offset: 0 }, { width: '0.012em', clipPath: 'inset(0 round 999px)', offset: 0.14, easing: 'cubic-bezier(.5,0,.3,1)' },
        { width: '0.16em', offset: 0.3, easing: 'cubic-bezier(.45,0,.3,1)' }, { width: '0.9em', offset: 0.58, easing: 'cubic-bezier(.4,0,.2,1)' },
        { width: `${fw}em`, clipPath: 'inset(0 round 999px)', offset: 1 }], o),
      q('[data-line]').animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 0, offset: 0.3 }, { opacity: 0, offset: 1 }], o),
      q('[data-row]').animate([{ gap: '0.026em', offset: 0 }, { gap: '0.026em', offset: 0.14 }, { gap: '0.05em', offset: 0.58 }, { gap: '0.085em', offset: 1 }], o),
      q('[data-top]').animate([{ opacity: 0, transform: 'translateY(-60%)', offset: 0 }, { opacity: 0, transform: 'translateY(-60%)', offset: 0.5 }, { opacity: 1, transform: 'none', offset: 0.86, easing: 'cubic-bezier(.2,.8,.2,1)' }, { opacity: 1, transform: 'none', offset: 1 }], o),
      q('[data-foot]').animate([{ opacity: 0, transform: 'translateY(80%)', offset: 0 }, { opacity: 0, transform: 'translateY(80%)', offset: 0.52 }, { opacity: 1, transform: 'none', offset: 0.9, easing: 'cubic-bezier(.2,.8,.2,1)' }, { opacity: 1, transform: 'none', offset: 1 }], o),
      q('[data-rule]').animate([{ transform: 'scaleX(0)', offset: 0 }, { transform: 'scaleX(0)', offset: 0.4 }, { transform: 'scaleX(1)', offset: 0.95 }, { transform: 'scaleX(1)', offset: 1 }], o),
    ]
    if (reduced()) anims.forEach((a) => a.finish())
    return anims
  }
  useEffect(() => {
    let anims: Animation[] = []
    document.fonts.ready.then(() => { anims = play() })
    const t = setInterval(() => setShot((s) => (s + 1) % PICKS.length), 2000)
    return () => { clearInterval(t); anims.forEach((a) => a.cancel()) }
  }, [])
  const replay = () => { const a = play('reverse'); a[0].finished.then(() => play()) }

  return (
    <section ref={root} className="relative flex h-svh min-h-[600px] flex-col justify-between overflow-hidden bg-fog px-layout py-s4 text-night">
      <p data-top className="text-nav font-medium text-night/60">{HERO.title.slice(0, 2).join(' ')}</p>
      <div className="flex justify-center [--fs:min(16.5vh,19vw)] md:[--fs:min(19.6vh,13.2vw)]">
        <div data-row className="flex items-center font-headline uppercase leading-[0.8] text-violet text-[length:var(--fs)]">
          <span>Gro</span>
          <span data-pill className="relative block h-[0.9em] overflow-hidden rounded-pill bg-night/10">
            {PICKS.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${i === shot ? 'opacity-100' : 'opacity-0'}`} />
            ))}
            <span data-line className="absolute inset-0 bg-night/30" />
          </span>
          <span>wth</span>
        </div>
      </div>
      <div data-foot className="flex flex-col gap-s3 md:flex-row md:items-end">
        <p className="max-w-[40ch] text-caption">{HERO.sub}</p>
        <span data-rule className="hidden h-px flex-1 origin-center bg-night/30 md:mb-6 md:block" />
        <div className="flex gap-s2">
          <Link href={HERO.primary.href} className="inline-flex h-btn-lg-h items-center rounded-pill bg-night px-btn-lg-x text-link font-medium text-white transition-colors hover:bg-violet">{HERO.primary.label}</Link>
          <button type="button" onClick={replay} className="h-btn-lg-h rounded-pill border border-night/25 px-btn-x text-nav font-medium">Replay</button>
        </div>
      </div>
    </section>
  )
}
