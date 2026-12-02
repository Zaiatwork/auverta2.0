'use client'

import Link from 'next/link'
import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

import { SUPER_POWERS, SUPER_POWERS_COPY } from '@/content/superPowers'
import { TILES } from '@/content/superPowerTiles'
import type { CardScene, CardState, GroupState } from './CardScene'
import MarqueeWord from './MarqueeWord'
import RevealLine from './RevealLine'
import {
  TEXT_MODE, R_HOLE_VW, R_RING_VW, N as BURST_N, angleOf, rotationOf, TUNE,
  LETTER_STAGGER, LINE_DELAY, RIGHT_DELAY, STAIR_START, STAIR_GAP,
} from './burst'

// copy vs cards (burst.ts TEXT_MODE). 'blend': ink-blend + difference above the canvas reads ink #1d1d1f on #f5f5f7 and
// inverts wherever a card passes behind a letter.
const LAYER = 'pointer-events-none relative flex flex-col gap-s4 px-layout py-s8 motion-safe:absolute motion-safe:inset-0 motion-safe:block motion-safe:p-0'
const COPY_LAYER ={ blend: 'z-[16] text-ink-blend mix-blend-difference', under: 'z-[14] text-ink', over: 'z-[16] text-ink' }[TEXT_MODE]

const OPENING = 1.5 // timeline time by which every burst card has joined the ring (DRIVER 'scroll' maps 0..this to 0..1)
// reduced motion: the burst cards stand still, fully formed, on the R_RING circle round the empty centre
const STILL_P = 0.5
const STILL_R = `${R_RING_VW}vw`
// the opening copy only fades (up and out) once the cards start forming the 3D ring, not as soon as the pin moves
const COPY_OUT_AT = 0.6

gsap.registerPlugin(ScrollTrigger, useGSAP)

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const COLS = 8
const ROWS = Math.ceil(TILES.length / COLS)
const WALL = { rotationX: 40, rotationZ: -26 } // lean of the wall, also the start pose of each service page
// wall cards near the middle of the visible (left) half that open into the service pages, in order
const LIFT = [19, 20, 27, 12].filter((i) => i < TILES.length)
const RING_SCALE = 0.72 // the ring sits at ~1/3 of the screen width, like the reference (the wall sets its own scale)
const PEEL_GAP = 0.02 // timeline units between cards leaving the ring for the wall (all landed by ~3.0)
const PAGE = 1.25 // timeline units per service page: open 0.5, hold, fold back 0.4
const SCREENS_PER_UNIT = 0.7 // pinned scroll = timeline length x this, in screens (~5 screens in total)
const rnd = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s) }
const pad = (n: number) => String(n).padStart(2, '0')
// staircase captions: desktop positions measured on the reference; phones get a shallower step under the burst
const STAIR = [
  'motion-safe:left-[6vw] motion-safe:top-[71vh] motion-safe:md:left-[29.5vw] motion-safe:md:top-[80vh]',
  'motion-safe:left-[20vw] motion-safe:top-[80vh] motion-safe:md:left-[44.9vw] motion-safe:md:top-[89vh]',
  'motion-safe:left-[34vw] motion-safe:top-[86vh] motion-safe:md:left-[60.4vw] motion-safe:md:top-[95.8vh]',
]

// Scroll story (reference frames 5-36): pages orbit round the headings -> pull into a tight spinning ring ->
// peel off the top one by one -> settle as a tilted wall on the left -> a wall card opens into each service page.
export default function SuperPowers() {
  const root = useRef<HTMLElement>(null)

  useGSAP(() => {
    // late fonts and images change the page height above/below the pin: re-measure once they are in
    const refresh = () => ScrollTrigger.refresh()
    document.fonts.ready.then(refresh)
    if (document.readyState === 'complete') refresh(); else addEventListener('load', refresh, { once: true })

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root)
      const pages = q('[data-page]') as HTMLElement[]
      const clip = q('[data-clip]')[0] as HTMLElement
      // cards and their nested groups are plain state in CSS terms (px, deg, y down); CardScene draws them in WebGL
      const cards: CardState[] = TILES.map(() => ({ x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1, bend: 0, o: 1, d: 1 }))
      const [tilt, orbit, spin]: GroupState[] = [0, 1, 2].map(() => ({ x: 0, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1 }))
      const W = () => innerWidth, H = () => innerHeight
      const phone = () => W() < 768
      const ang = (i: number) => (i * TUNE.ringSpacing * Math.PI) / 180 // 9 deg x 40 cards = the full ring
      const cw = () => gsap.utils.clamp(64, 160, W() * 0.1) // card width in css px (3:4)
      const ch = () => (cw() * 4) / 3

      let scene: CardScene | null = null
      let dead = false
      // start: when the section entered view (the burst is empty before); scroll: opening scroll progress (DRIVER 'scroll')
      const flow = { scroll: 0, start: Infinity }

      // opening copy, seconds after the section enters view: letters fade in left to right with a ~4-letter soft tail
      // (line 2 after line 1, right block after left), then the staircase lines rise out of their masks
      const intro = gsap.timeline({ paused: true })
      ;([['L1', 0], ['L2', LINE_DELAY], ['R1', RIGHT_DELAY], ['R2', RIGHT_DELAY + LINE_DELAY]] as const).forEach(([g, at]) => {
        intro.fromTo(q(`[data-rv="${g}"]`), { opacity: 0 }, { opacity: 1, duration: LETTER_STAGGER * 4, stagger: LETTER_STAGGER, ease: 'power2.out' }, at)
      })
      intro.fromTo(q('[data-stair]'), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: STAIR_GAP }, STAIR_START)
      // IntersectionObserver, not a ScrollTrigger: it also fires when the page jumps straight to the section
      // (anchor link, restored scroll), where onEnter was skipped and the letters stayed at opacity 0
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && flow.start === Infinity) { flow.start = performance.now() / 1000; intro.restart() }
        // fully back above the section: empty again, so it replays next time
        else if (!e.isIntersecting && e.boundingClientRect.top > 0) { flow.start = Infinity; intro.pause(0) }
      }, { threshold: 0.25 })
      io.observe(q('[data-stage]')[0])
      // ?debug=hole shows the hole rim for tuning R_HOLE
      const debugRing = q('[data-debug-hole]')[0] as HTMLElement | undefined
      if (debugRing) debugRing.hidden = new URLSearchParams(location.search).get('debug') !== 'hole'
      // dev-only tuning panel; NODE_ENV is inlined at build, so production drops this branch and lil-gui
      let closePanel: (() => void) | undefined
      if (process.env.NODE_ENV !== 'production') {
        import('./DebugPanel').then(({ default: open }) => { if (!dead) closePanel = open(() => ScrollTrigger.refresh()) })
      }
      import('./CardScene').then(({ createCardScene }) => {
        if (dead) return
        scene = createCardScene(clip, TILES.map((t) => `${BASE}${t.src}`), cards, [tilt, orbit, spin], flow)
        scene?.resize(cw())
      })
      const onResize = () => scene?.resize(cw())
      ScrollTrigger.addEventListener('refresh', onResize)
      const render = () => scene?.render()
      gsap.ticker.add(render)
      // radial cards (rolodex): each card spans R +- cw/2, so a small radius keeps the hollow centre tight
      const ringR = () => Math.max(80, cw() * TUNE.ringRadius)
      const deg = (i: number) => (ang(i) * 180) / Math.PI
      // wall bleeds past the edges like the reference; on desktop it is cut at the middle (clip below), text side stays clean
      const wallScale = () => (W() * (phone() ? 1.5 : 1.05)) / (COLS * 1.1 * cw())

      gsap.set(pages, { autoAlpha: 0, transformPerspective: 1100 })

      // sine eases: gentle starts/stops, so under scrub the phases blend instead of stop-and-go
      const tl = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        onUpdate: () => { flow.scroll = Math.min(1, tl.time() / OPENING); scene?.invalidate() },
      })

      // 1. tunnel (premotio opening): cards sit round an empty centre; while d = 1, CardScene flies each one towards
      //    the camera on its own loop (small and sharp far away, big and soft up close) and tumbles it, with no scroll
      const tunnel = (i: number) => ang(i) + (rnd(i, 1) - 0.5) * 0.5
      // radius at z = 0, as a share of the half-diagonal (a circle, not the screen's ellipse, so cards leave by every edge
      // before they grow huge); the tunnel (CardScene) scales it from ~0.14x at birth to off-screen
      const reach = (i: number) => (0.55 + rnd(i, 2) * 0.45) * Math.hypot(W(), H()) * 0.5
      tl.fromTo(cards, {
        x: (i: number) => Math.cos(tunnel(i)) * reach(i),
        y: (i: number) => Math.sin(tunnel(i)) * reach(i),
        z: (i: number) => -1500 + rnd(i, 3) * 1750,
        // flat on the screen plane (2D): no X/Y tilt, just one fixed in-plane tilt per card, as in the reference frames
        rotationX: 0,
        rotationY: 0,
        rotationZ: (i: number) => (rnd(i, 6) - 0.5) * 60,
        scale: 0.85, // ~100-150px on a 1440 screen, the card size in the reference frames
        bend: 0,
        o: 1, d: 1,
      }, {
        duration: 0.3, ease: 'none',
      }, 0)
        // one direction only, slowing into the ring (a swing out and back read as a bounce)
        .fromTo(orbit, { rotationZ: -40 }, { rotationZ: 0, duration: 1.3, ease: 'sine.out' }, 0)
        .to(q('[data-copy]'), { autoAlpha: 0, y: -40, stagger: 0.05, duration: 0.25 }, COPY_OUT_AT) // up 40px and out

      // 2. the same cards leave the tunnel ONE BY ONE, in ring order, and slot into a rolodex ring that fills up as
      //    you scroll (the rest keep floating until their turn). Radial: edge-on at the front, face-on at the sides.
        .to(cards, {
          x: (i: number) => Math.sin(ang(i)) * ringR(), y: 0, z: (i: number) => Math.cos(ang(i)) * ringR(),
          rotationX: 0, rotationY: (i: number) => deg(i) + 90, rotationZ: 0, scale: 1.4, bend: () => TUNE.pageCurl, // pages of a fanned book
          d: 0, duration: 0.35, ease: 'power2.inOut', stagger: { amount: 0.85 },
        }, 0.3)
        // seen from above enough that the ring's top rim reads as an ellipse (reference ring)
        .fromTo(tilt, { rotationX: 0, rotationZ: 0, x: 0, scale: 1 }, { rotationX: () => TUNE.ringTilt, scale: RING_SCALE, duration: 0.6 }, 0.6)
        // a full turn, finished before the peel so the card at the back of the ring is the one on top
        .fromTo(spin, { rotationY: 0 }, { rotationY: 360, duration: 1.1, ease: 'none' }, 0.6)

      // 3. one card at a time leaves the top of the ring (the back, highest on screen), arcs up and over, and lands in
      //    its wall slot; the next follows PEEL_GAP later in ring order, so a stream flows from ring to wall
      const back = Math.round(180 / TUNE.ringSpacing) % cards.length
      cards.forEach((c, i) => {
        const at = 1.7 + ((i - back + cards.length) % cards.length) * PEEL_GAP
        tl.to(c, { y: () => -H() * 0.3, rotationX: -50, bend: -0.45, duration: 0.16, ease: 'power1.out' }, at)
          .to(c, {
            x: () => ((i % COLS) - (COLS - 1) / 2) * cw() * 1.1,
            y: () => (Math.floor(i / COLS) - (ROWS - 1) / 2) * ch() * 1.08,
            // nearest full turn, so no card spins more than half a turn on the way down; pages land flat
            z: 0, rotationX: 0, rotationY: Math.round((deg(i) + 90) / 360) * 360, scale: 1, bend: 0,
            duration: 0.32, ease: 'sine.inOut',
          }, at + 0.16)
      })
      tl.to(tilt,{ ...WALL, x: () => -W() * (phone() ? 0 : 0.24), y: 0, scale: wallScale, duration: 0.8 }, 2.0)
        .fromTo(clip, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: () => `inset(0% ${phone() ? 0 : 50}% 0% 0%)`, duration: 0.6 }, 2.2)
        // desktop: the heading comes back on the clean right half, as the reference does next to its wall
        .fromTo(q('[data-side]'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.06 }, 2.4)

      // 4. a wall card opens into each service page, one at a time
      // the right-half copy stays: service pages (z-20) open over it, and it is there again between them
      const t0 = tl.duration() + 0.1
      pages.forEach((p, k) => {
        const at = t0 + k * PAGE
        const idx = LIFT[k % LIFT.length]
        const card = cards[idx]
        // measured when the tween first runs, so it is where the card sits on the finished wall
        const centre = () => scene?.screenOf(idx) ?? { x: W() / 2, y: H() / 2 }
        const side = () => (cw() * wallScale()) / 2
        const origin = () => { const c = centre(); return `${c.x}px ${c.y}px` }
        const shut = () => {
          const { x: cx, y: cy } = centre(), hw = side(), hh = hw * 4 / 3
          return `inset(${cy - hh}px ${W() - cx - hw}px ${H() - cy - hh}px ${cx - hw}px round 10px)`
        }
        const reveal = p.querySelectorAll('[data-reveal]')
        tl.set(card, { o: 0 }, at)
          .set(p, { autoAlpha: 1 }, at)
          .fromTo(p, { transformOrigin: origin, clipPath: shut, ...WALL }, {
            clipPath: 'inset(0px 0px 0px 0px round 0px)', rotationX: 0, rotationZ: 0,
            duration: 0.5, ease: 'power3.inOut', immediateRender: false,
          }, at)
          .fromTo(p.querySelector('img'), { scale: 1.2 }, { scale: 1, duration: 0.7, ease: 'none', immediateRender: false }, at)
          .from(reveal, { autoAlpha: 0, y: 30, stagger: 0.05, duration: 0.25 }, at + 0.35)
        if (k === pages.length - 1) return
        // fold back into its slot on the wall so the next card can open
        tl.to(reveal, { autoAlpha: 0, duration: 0.15 }, at + 0.8)
          .to(p, { clipPath: shut, ...WALL, duration: 0.4, ease: 'power3.inOut' }, at + 0.85)
          .set(p, { autoAlpha: 0 }, at + 1.25)
          .set(card, { o: 1 }, at + 1.25)
      })
      tl.to({}, { duration: 0.6 }) // hold on the last page before unpinning

      // premotio-style motion blur + RGB split, scaled by scroll speed (done in CardScene's shader)
      const blur = { v: 0 }
      const paintBlur = () => scene?.setVelocity(blur.v < 0.01 ? 0 : blur.v)
      ScrollTrigger.create({
        animation: tl, trigger: q('[data-stage]')[0], start: 'top top', pin: true, scrub: 0.8, invalidateOnRefresh: true,
        end: () => `+=${tl.duration() * innerHeight * SCREENS_PER_UNIT}`,
        onUpdate: (self) => {
          const v = Math.min(1, Math.abs(self.getVelocity()) / 2500)
          // rise to the current speed, then settle to 0: ScrollTrigger stops calling onUpdate when scrolling stops, so
          // without the second step a fast jump left the blur + RGB split stuck on
          gsap.to(blur, {
            keyframes: [{ v, duration: 0.15, ease: 'power2.out' }, { v: 0, duration: 0.2, ease: 'power2.in' }],
            overwrite: true, onUpdate: paintBlur,
          })
        },
        // past the section: canvas out of the way (and its IntersectionObserver stops all GPU work); back again on return
        onLeave: () => { clip.style.visibility = 'hidden' },
        onEnterBack: () => { clip.style.visibility = '' },
      })

      return () => {
        dead = true
        closePanel?.()
        io.disconnect()
        gsap.ticker.remove(render)
        ScrollTrigger.removeEventListener('refresh', onResize)
        scene?.dispose()
      }
    })
    return () => removeEventListener('load', refresh)
  }, { scope: root })

  const n = SUPER_POWERS.length
  // art direction: the orbit headings copy the reference frames (tight Inter, not a type-scale step)
  const head = 'text-headline font-medium' // premotio hero headline: 56 / 80 / 100px, 500, line-height 0.9
  // right-half block next to the wall, drawn in both copy layers so they line up: the blend layer shows the big heading,
  // the plain layer the captions and CTA; each keeps the other's parts as invisible spacers
  const side = (blend: boolean) => {
    const show = (mine: boolean) => (mine ? { 'data-side': true } : { 'aria-hidden': true })
    const cta = 'mt-s6 flex w-fit min-h-11 items-center gap-2 rounded-pill bg-ink px-6 text-small font-semibold text-canvas [text-shadow:none]'
    return (
      <div className="hidden motion-safe:block motion-safe:absolute motion-safe:inset-x-layout motion-safe:bottom-[8vh] md:inset-x-auto md:bottom-auto md:left-1/2 md:right-0 md:top-1/2 md:-translate-y-1/2 md:px-[6vw]">
        <p {...show(blend)} aria-hidden className={`${head} invisible`}>Super<br />Powers</p>
        <p {...show(!blend)} className="invisible mt-s4 max-w-[22rem] text-caption font-semibold">{SUPER_POWERS_COPY.side[0]}</p>
        <p {...show(!blend)} className="invisible mt-s2 max-w-[22rem] text-caption font-semibold md:ml-[3.5rem] lg:ml-[8rem]">{SUPER_POWERS_COPY.side[1]}</p>
        {blend ? <span aria-hidden className={`invisible ${cta}`}>{SUPER_POWERS_COPY.cta.label} →</span> : (
          <Link data-side href={SUPER_POWERS_COPY.cta.href} className={`pointer-events-auto invisible transition-opacity hover:opacity-80 ${cta}`}>
            {SUPER_POWERS_COPY.cta.label} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    )
  }
  return (
    <section ref={root} id="super-powers" aria-label="Super Powers" className="bg-canvas text-night">
      {/* bg-canvas HERE, not only on the section: the pinned stage is its own compositing group, and difference-blended
          copy needs an opaque backdrop inside that group or white text vanishes on the page */}
      {/* isolate + the #f5f5f7 background ON the stage: the difference-blended copy needs an opaque backdrop inside
          its own group, or white text vanishes on the page */}
      <div data-stage className="relative isolate bg-canvas motion-safe:h-svh motion-safe:overflow-hidden">
        {/* opening copy; positions measured on the reference frames (1862 x 948), in vw / vh */}
        <div className={`${LAYER} ${COPY_LAYER}`}>
          <h2 data-copy aria-label="Super Powers" className="font-headline text-burst uppercase motion-safe:absolute motion-safe:left-[4.5vw] motion-safe:top-[calc(28vh-5.2vw)]">
            <RevealLine group="L1" text="Super" />
            <RevealLine group="L2" text="Powers" />
          </h2>
          <p data-copy aria-hidden className="font-headline text-burst uppercase motion-safe:absolute motion-safe:right-[4.7vw] motion-safe:top-[calc(28vh-5.2vw)] motion-safe:text-right">
            <RevealLine group="R1" parts={['(', <MarqueeWord key="w" word="four" />, ')']} />
            <RevealLine group="R2" text="of them" />
          </p>
          {side(true)}
        </div>
        {/* small copy: normal blending above the canvas, dark ink with a canvas-coloured halo, so a card passing behind
            never hides it (difference blend made it vanish over mid-grey cards) */}
        <div className={`${LAYER} z-[17] text-ink [text-shadow:0_0_6px_var(--color-canvas),0_0_14px_var(--color-canvas)]`}>
          {/* staircase, descending left to right; each line rises out of its own mask */}
          {SUPER_POWERS_COPY.captions.map((c, k) => (
            <div key={c} data-copy
              className={`overflow-hidden text-stair font-semibold max-md:leading-[1.3] motion-safe:absolute motion-safe:max-w-[62vw] motion-safe:md:max-w-[18vw] ${STAIR[k]}`}>
              <p data-stair>{c}</p>
            </div>
          ))}
          {side(false)}
        </div>

        {/* WebGL card layer (CardScene canvas goes in here): z-15, between the copy (14 or 16, TEXT_MODE) and the service
            pages (z-20); the fixed nav (z-100) stays above. clip-path cuts the wall at the middle. */}
        <div data-clip aria-hidden className="pointer-events-none absolute inset-0 z-[15] motion-reduce:hidden" />
        {/* ?debug=hole: the hole rim as a thin outline, for tuning R_HOLE (hidden otherwise) */}
        <div aria-hidden hidden data-debug-hole className="pointer-events-none absolute left-1/2 top-1/2 z-[18] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-pink"
          style={{ width: `${R_HOLE_VW * 2}vw`, height: `${R_HOLE_VW * 2}vw` }} />

        {/* reduced motion: the burst cards held still on a ring at mid progress, around the empty hole */}
        <div aria-hidden className="relative hidden h-svh overflow-hidden motion-reduce:block">
          {TILES.slice(0, BURST_N).map((t, i) => {
            const a = (angleOf(i) * Math.PI) / 180
            return (
              // eslint-disable-next-line @next/next/no-img-element -- static export, unoptimized
              <img key={i} src={`${BASE}${t.src}`} alt="" width={160} height={213} loading="lazy" decoding="async"
                className="absolute left-1/2 top-1/2 aspect-[3/4] w-[9vw] rounded-tile object-cover"
                style={{ transform: `translate(-50%, -50%) translate(calc(${Math.cos(a).toFixed(4)} * ${STILL_R}), calc(${Math.sin(a).toFixed(4)} * ${STILL_R})) rotate(${rotationOf(i, STILL_P).toFixed(1)}deg)` }} />
            )
          })}
        </div>

        {SUPER_POWERS.map((s, k) => (
          <article key={s.href} data-page className="relative z-20 flex min-h-svh items-end overflow-hidden bg-night text-white motion-safe:invisible motion-safe:absolute motion-safe:inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, unoptimized */}
            <img src={`${BASE}/images/super-power/${s.imgs[0]}`} alt="" width={1440} height={900} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-night/10" />
            <div className="relative w-full px-layout pb-section">
            <div className="mx-auto max-w-content">
              <p data-reveal className="text-nav font-medium tabular-nums text-white/70">{pad(k + 1)} / {pad(n)}</p>
              <h3 data-reveal className="mt-s2 font-headline text-headline leading-headline-display uppercase">
                {s.title[0]}<br />{s.title[1]}
              </h3>
              <p data-reveal className="mt-s3 max-w-[34ch] text-body text-white/75">{s.text}</p>
              <Link data-reveal href={s.href} className="mt-s4 inline-flex min-h-11 items-center rounded-pill bg-white px-7 text-small text-night transition-transform hover:scale-105">
                Explore in detail
              </Link>
            </div>
            </div>
          </article>
        ))}
      </div>
      {/* keyboard route to the services: the pages above only appear on scroll. Shows itself when a link has focus. */}
      <nav aria-label="Super Powers services" className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:left-4 focus-within:top-4 focus-within:z-50 focus-within:rounded-lg focus-within:bg-white focus-within:p-4 focus-within:shadow-lg motion-reduce:hidden">
        <ul className="flex flex-col gap-2 text-night">
          {SUPER_POWERS.map((s) => (
            <li key={s.href}><Link href={s.href} className="underline">{s.title[0]} {s.title[1]}</Link></li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
