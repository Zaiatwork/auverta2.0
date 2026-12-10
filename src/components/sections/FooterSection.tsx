'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { OFFERS, caseHref, lpHref, serviceHref } from '@/content/offers'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { SITE } from '@/content/site'
import { prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

// Footer column title and button per Super Power (Auverta Website Copy, section 9).
const COLUMN_COPY: Record<string, { title: string; cta: string }> = {
  'branding-identity': { title: 'Branding', cta: 'Start a branding project' },
  'web-design-development': { title: 'Websites', cta: 'Start a website project' },
  'ai-content': { title: 'AI Content', cta: 'Start a content project' },
  'digital-marketing': { title: 'Digital Marketing', cta: 'Start a marketing project' },
  seo: { title: 'SEO', cta: 'Start a Google-glow-up project' },
}

const NAV_ITEMS = [
  { label: 'Super Powers', href: '#super-powers' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Our Flow', href: '#flow' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#cta' },
]

const STAGGER = 0.025
const REVEAL_DURATION = 0.25

function RevealLink({
  href,
  label,
  reduceMotion,
}: {
  href: string
  label: string
  reduceMotion: boolean
}) {
  const chars = label.split('')

  if (reduceMotion) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block font-display text-[clamp(34px,5vw,64px)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-paper transition-colors hover:text-lime"
      >
        {label}
      </a>
    )
  }

  return (
    <motion.a
      initial="initial"
      whileHover="hovered"
      whileFocus="hovered"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="relative block w-fit overflow-hidden whitespace-nowrap font-display text-[clamp(34px,5vw,64px)] font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime"
    >
      <div aria-hidden="true">
        {chars.map((char, i) => (
          <motion.span
            key={i}
            variants={{
              initial: { y: 0 },
              hovered: { y: '-100%' },
            }}
            transition={{
              duration: REVEAL_DURATION,
              ease: 'easeInOut',
              delay: STAGGER * i,
            }}
            className="inline-block will-change-transform"
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 text-lime">
        {chars.map((char, i) => (
          <motion.span
            key={i}
            variants={{
              initial: { y: '100%' },
              hovered: { y: 0 },
            }}
            transition={{
              duration: REVEAL_DURATION,
              ease: 'easeInOut',
              delay: STAGGER * i,
            }}
            className="inline-block will-change-transform"
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </motion.a>
  )
}

export default function FooterSection() {
  const wordmarkBandRef = useRef<HTMLDivElement>(null)
  const wordmarkWrapRef = useRef<HTMLDivElement>(null)
  const wordmarkTextRef = useRef<HTMLSpanElement>(null)
  const wordmarkSquashRef = useRef<HTMLDivElement>(null)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [studioClock, setStudioClock] = useState('')

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(mq.matches || prefersReducedMotion())
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setStudioClock(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }),
      )
    }
    queueMicrotask(tick)
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Fit the edge-to-edge "AUVERTA" display wordmark precisely across full viewport width
  useLayoutEffect(() => {
    const wrap = wordmarkWrapRef.current
    const text = wordmarkTextRef.current
    if (!wrap || !text) return

    const squash = wordmarkSquashRef.current
    let rafId = 0
    let lastWidth = 0
    let lastHeight = 0
    let disposed = false

    const fit = (force = false) => {
      if (disposed) return
      const targetWidth = wrap.clientWidth
      const targetHeight = wrap.clientHeight
      if (!targetWidth) return
      if (!force && Math.abs(targetWidth - lastWidth) < 0.5 && Math.abs(targetHeight - lastHeight) < 0.5) return
      lastWidth = targetWidth
      lastHeight = targetHeight

      const prevSize = text.style.fontSize
      text.style.fontSize = '100px'

      const range = document.createRange()
      range.selectNodeContents(text)
      const measuredWidth = range.getBoundingClientRect().width
      range.detach()

      if (measuredWidth > 0) {
        const nextSize = (targetWidth / measuredWidth) * 100
        text.style.fontSize = `${nextSize}px`
        // Squash further when the band is shorter than the glyphs at full stretch (0.82 line-height x 0.88 max scaleY), so the footer fits one screen
        if (squash && targetHeight) {
          squash.style.transform = `scaleY(${Math.min(1, targetHeight / (nextSize * 0.82 * 0.88))})`
        }
      } else {
        text.style.fontSize = prevSize
      }
    }

    const scheduleFit = (force = false) => {
      if (rafId) window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        fit(force)
      })
    }

    fit(true)
    const observer = new ResizeObserver(() => scheduleFit(false))
    observer.observe(wrap)
    document.fonts?.ready.then(() => scheduleFit(true)).catch(() => {})

    return () => {
      disposed = true
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  // Curtain screens (same media query as globals.css) pin the footer, so the band never moves:
  // there the stretch follows the page lifting off instead.
  const mainRef = useRef<HTMLElement | null>(null)
  const [curtain, setCurtain] = useState(false)
  useLayoutEffect(() => {
    const prev = wordmarkBandRef.current?.closest('footer')?.previousElementSibling
    mainRef.current = prev instanceof HTMLElement && prev.tagName === 'MAIN' ? prev : null
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 600px)')
    const sync = () => setCurtain(mq.matches && !!mainRef.current)
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const { scrollYProgress: bandProgress } = useScroll({
    target: wordmarkBandRef,
    offset: ['start end', 'end end'],
  })
  const { scrollYProgress: liftProgress } = useScroll({
    target: mainRef,
    offset: ['end end', 'end start'],
  })

  // Blocky horizontal stance at rest (0.54) stretching smoothly up to crisp condensed monument (0.88) at scroll bottom
  const scaleY = useTransform(curtain ? liftProgress : bandProgress, [0, 0.35, 1], [0.54, 0.72, 0.88])

  const isHome = usePathname() === '/'
  // Hash links scroll on the home page and navigate there from other pages
  const hrefFor = (href: string) => (href.startsWith('#') && !isHome ? `/${href}` : href)
  const handleSmoothAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!isHome || !href.startsWith('#')) return
    e.preventDefault()
    scrollToTarget(href, 1.25, -24)
  }

  return (
    // site-footer: curtain reveal in globals.css (page lifts off this footer on large screens)
    <footer
      data-surface="dark"
      className="site-footer relative bg-night text-paper lg:flex lg:min-h-svh lg:flex-col"
      style={{ overflowX: 'clip' }}
    >
      {/* 1. Social Reveal Links (hover.dev/components/links#reveal-links style) + Concise Studio Links */}
      <div className="mx-auto w-full max-w-[1440px] px-[clamp(20px,4vw,56px)] pt-[clamp(32px,4vw,56px)] pb-6">
        <div className="grid items-end gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">
              Follow the studio
            </p>
            <ul className="flex flex-col gap-2">
              {SITE.social.map((social) => (
                <li key={social.href}>
                  <RevealLink
                    href={social.href}
                    label={social.label}
                    reduceMotion={reduceMotion}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end lg:text-right">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper/55">
                Start a conversation
              </p>
              <a
                href={`mailto:${SITE.email}`}
                className="mt-1.5 inline-block font-display text-2xl font-bold tracking-[-0.02em] text-paper underline decoration-white/25 underline-offset-4 transition-colors hover:text-lime hover:decoration-lime md:text-3xl"
              >
                {SITE.email}
              </a>
            </div>

            <nav aria-label="Footer navigation">
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] lg:justify-end">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={hrefFor(item.href)}
                      onClick={(e) => handleSmoothAnchor(e, item.href)}
                      className="text-paper/75 transition-colors hover:text-lime"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/privacy" className="text-paper/55 transition-colors hover:text-lime">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-paper/55 transition-colors hover:text-lime">
                    Terms
                  </Link>
                </li>
              </ul>
            </nav>

            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">
              &copy; {new Date().getFullYear()} {SITE.name}. Made with colour, coffee and a lot of care.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Every service, its landing page and its case studies */}
      <nav aria-label="Super Powers" className="mx-auto w-full max-w-[1440px] px-[clamp(20px,4vw,56px)] pb-4">
        <ul className="grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-5">
          {OFFERS.map((o) => (
            <li key={o.slug} className="flex flex-col gap-1 text-sm">
              <Link href={serviceHref(o.slug)} className="font-display text-base font-extrabold tracking-[-0.02em] text-paper transition-colors hover:text-lime">
                {COLUMN_COPY[o.slug]?.title ?? o.title}
              </Link>
              <Link href={lpHref(o.slug)} className="font-mono text-[10px] uppercase tracking-[0.14em] text-lime transition-opacity hover:opacity-80">
                {COLUMN_COPY[o.slug]?.cta ?? 'Start a project'} &rarr;
              </Link>
              {o.cases.map((c) => (
                <Link key={c.slug} href={caseHref(o.slug, c.slug)} className="text-paper/60 transition-colors hover:text-lime">
                  {c.title}
                </Link>
              ))}
            </li>
          ))}
        </ul>
      </nav>

      {/* 4. Scroll-Stretching Full-Width Edge-to-Edge Condensed Wordmark */}
      <div
        ref={wordmarkBandRef}
        aria-hidden="true"
        // overflow-y clip: the 0.82 line-height glyph box otherwise hangs past the page end (white strip under footer)
        // flex-1 on desktop: the band takes whatever height is left so the whole footer fits one screen
        className="relative min-h-[calc(22vw+28px)] [overflow-y:clip] lg:min-h-[120px] lg:flex-1"
      >
        <div
          ref={wordmarkWrapRef}
          className="absolute inset-x-[clamp(8px,1.2vw,20px)] top-[clamp(12px,2vw,24px)] bottom-3 flex items-end overflow-visible select-none"
        >
          <div ref={wordmarkSquashRef} className="w-full origin-bottom">
          <motion.span
            ref={wordmarkTextRef}
            style={{
              scaleY: reduceMotion ? 0.8 : scaleY,
              transformOrigin: '50% 100%',
            }}
            className="block w-full whitespace-nowrap text-center font-condensed font-normal uppercase leading-[0.82] tracking-[-0.015em] text-paper will-change-transform"
          >
            Auverta
          </motion.span>
          </div>
        </div>
      </div>

      {/* 5. Bottom Signature Strip */}
      <div>
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-[clamp(20px,4vw,56px)] py-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/65 md:pr-36">
          <p>Bold design. Smooth sailing.</p>
          <div className="flex items-center gap-6">
            <span className="tabular-nums">{studioClock || '--:--:--'}</span>
            <button
              type="button"
              onClick={() => scrollToTarget(0, 1.5, 0)}
              className="inline-flex min-h-[28px] items-center gap-1.5 text-lime transition-opacity hover:opacity-80"
            >
              <span>Take me back up</span>
              <span aria-hidden="true">&uarr;</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
