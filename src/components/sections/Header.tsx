'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Logo } from '@/src/components/ui/Logo'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { ensureGsap, gsap, prefersReducedMotion, ScrollTrigger, scrollToTarget } from '@/src/lib/motion'

const NAV_LINKS = [
  { label: 'Super Powers', href: '#super-powers' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Our Flow', href: '#flow' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#cta' },
]
// Sections watched for the active link; ones not in the nav clear it.
const WATCHED = ['#hero', '#about', ...NAV_LINKS.map((l) => l.href)]

const FLOAT_AT = 120 // px scrolled before the bar turns into the floating pill
const TUCK_AFTER = 0.6 // viewport heights scrolled before the pill hides on scroll-down

const NAV_LINK_CLASS =
  'relative inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap text-sm font-medium text-night/70 transition-colors duration-200 hover:text-night after:absolute after:bottom-1.5 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-violet after:transition-transform after:duration-200 hover:after:scale-x-100'
const PILL_LINK_CLASS =
  'relative z-10 inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-night/70 transition-colors duration-200 hover:text-night aria-[current=true]:text-night'

const MENU_BUTTON_CLASS =
  'inline-flex min-h-[40px] min-w-[44px] items-center justify-center rounded-full border border-night/15 bg-white/80 px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-night lg:hidden'

export default function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const pillLinksRef = useRef<Record<string, HTMLAnchorElement | null>>({})

  const [menuOpen, setMenuOpen] = useState(false)
  const [floating, setFloating] = useState(false)
  const [tucked, setTucked] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  const isHome = usePathname() === '/'
  // Section anchors live on the home page; elsewhere they navigate there
  const hrefFor = (href: string) => (isHome || !href.startsWith('#') ? href : `/${href}`)

  // Wait for the home preloader before showing the header
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    ensureGsap()

    const win = window as unknown as {
      __auvertaPreloaderLifted?: boolean
      __auvertaHeroRevealed?: boolean
    }
    const alreadyRevealed = Boolean(!isHome || win.__auvertaPreloaderLifted || win.__auvertaHeroRevealed)

    const ctx = gsap.context(() => {
      if (prefersReducedMotion() || alreadyRevealed) {
        gsap.set(header, { opacity: 1 })
        return
      }

      gsap.set(header, { opacity: 0 })
      const onReveal = () => {
        gsap.to(header, { opacity: 1, duration: 0.45, ease: 'power2.out' })
      }
      window.addEventListener('auverta:nav-reveal', onReveal, { once: true })
      const failsafe = window.setTimeout(onReveal, 4000)
      return () => {
        window.clearTimeout(failsafe)
        window.removeEventListener('auverta:nav-reveal', onReveal)
      }
    }, header)

    return () => ctx.revert()
  }, [isHome])

  // Bar -> floating pill, hide on scroll-down, page progress line
  useEffect(() => {
    ensureGsap()
    const reduced = prefersReducedMotion()
    const sync = (y: number, direction: number, progress: number) => {
      setFloating(y > FLOAT_AT)
      setTucked(!reduced && direction === 1 && y > window.innerHeight * TUCK_AFTER)
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
    }
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => sync(self.scroll(), self.direction, self.progress),
    })
    sync(st.scroll(), 0, st.progress)
    return () => st.kill()
  }, [])

  // Active section: whichever watched section crosses the viewport centre line
  useEffect(() => {
    if (!isHome) return
    const els = WATCHED.map((id) => document.querySelector<HTMLElement>(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    )
    const navIds = new Set(NAV_LINKS.map((l) => l.href))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const id = `#${e.target.id}`
          setActive(navIds.has(id) ? id : null)
        })
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [isHome])

  // Lime indicator slides to the active pill link (FLIP: width is set once, only x/scaleX animate)
  useEffect(() => {
    const ind = indicatorRef.current
    if (!ind) return
    ensureGsap()
    const link = active ? pillLinksRef.current[active] : null
    if (!link || !floating) {
      gsap.to(ind, { opacity: 0, duration: 0.2, ease: 'power2.out' })
      return
    }
    const parent = ind.parentElement?.getBoundingClientRect()
    if (!parent) return
    const target = link.getBoundingClientRect()
    const prev = ind.getBoundingClientRect()
    const wasVisible = Number(gsap.getProperty(ind, 'opacity')) > 0.05 && prev.width > 0
    const x = target.left - parent.left

    ind.style.width = `${target.width}px`
    if (!wasVisible || prefersReducedMotion()) {
      gsap.set(ind, { x, scaleX: 1, opacity: 1, transformOrigin: 'left center' })
      return
    }
    gsap.fromTo(
      ind,
      { x: prev.left - parent.left, scaleX: prev.width / target.width, transformOrigin: 'left center' },
      { x, scaleX: 1, opacity: 1, duration: 0.45, ease: 'power3.out', overwrite: true },
    )
  }, [active, floating])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false)
    if (!isHome || !href.startsWith('#')) return
    e.preventDefault()
    scrollToTarget(href, 1.25, -24)
  }

  const pillHidden = !floating || (tucked && !menuOpen)

  return (
    <>
      <header ref={headerRef} className="pointer-events-none fixed inset-x-0 top-0 z-50">
        {/* Top of page: full-width bar */}
        <div
          inert={floating}
          className={`pointer-events-auto border-b border-night/10 bg-paper/80 px-[clamp(20px,5vw,72px)] backdrop-blur-xl transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
            floating ? 'pointer-events-none -translate-y-full opacity-0' : ''
          }`}
        >
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 md:gap-8">
            <Link
              href={hrefFor('#hero')}
              onClick={(e) => handleAnchor(e, '#hero')}
              aria-label="Auverta Studio home"
              data-header-logo-target
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap transition-opacity duration-200 hover:opacity-85"
            >
              <Logo size="sm" markColor="var(--lime)" markStroke="rgba(19, 13, 42, 0.24)" textColor="var(--night)" />
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
              {NAV_LINKS.map((item) => (
                <Link key={item.href} href={hrefFor(item.href)} onClick={(e) => handleAnchor(e, item.href)} className={NAV_LINK_CLASS}>
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden lg:block">
                <ConnectButton href={hrefFor('#cta')} onClick={(e) => handleAnchor(e, '#cta')} size="sm" />
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-sheet"
                aria-label="Open navigation menu"
                className={MENU_BUTTON_CLASS}
              >
                Menu
              </button>
            </div>
          </div>
        </div>

        {/* After scrolling: floating island pill */}
        <div
          inert={!floating}
          className={`pointer-events-auto absolute left-1/2 top-3 w-[min(calc(100%-24px),760px)] -translate-x-1/2 transition-[opacity,transform] duration-300 ease-out focus-within:translate-y-0 focus-within:opacity-100 motion-reduce:transition-none ${
            pillHidden ? '-translate-y-[140%] opacity-0' : 'translate-y-0 opacity-100'
          } ${floating ? '' : 'pointer-events-none'}`}
        >
          <div className="relative flex h-14 items-center justify-between gap-3 overflow-hidden rounded-full border border-night/10 bg-paper/85 pl-5 pr-2 auverta-card-shadow backdrop-blur-xl">
            <Link
              href={hrefFor('#hero')}
              onClick={(e) => handleAnchor(e, '#hero')}
              aria-label="Auverta Studio home"
              className="inline-flex min-h-[40px] shrink-0 items-center transition-opacity duration-200 hover:opacity-85"
            >
              <Logo size="sm" markColor="var(--lime)" markStroke="rgba(19, 13, 42, 0.24)" textColor="var(--night)" />
            </Link>

            <nav aria-label="Primary navigation" className="relative hidden items-center lg:flex">
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1/2 h-9 -translate-y-1/2 rounded-full bg-lime opacity-0"
              />
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  ref={(el) => {
                    pillLinksRef.current[item.href] = el
                  }}
                  href={hrefFor(item.href)}
                  onClick={(e) => handleAnchor(e, item.href)}
                  aria-current={active === item.href ? 'true' : undefined}
                  className={PILL_LINK_CLASS}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden lg:block">
                <ConnectButton href={hrefFor('#cta')} onClick={(e) => handleAnchor(e, '#cta')} size="sm">
                  Connect
                </ConnectButton>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-sheet"
                aria-label="Open navigation menu"
                className={MENU_BUTTON_CLASS}
              >
                Menu
              </button>
            </div>

            {/* Whole-page scroll progress */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-0 h-[2px] overflow-hidden rounded-full bg-night/8">
              <span ref={progressRef} style={{ transform: 'scaleX(0)' }} className="block h-full w-full origin-left bg-violet" />
            </span>
          </div>
        </div>
      </header>

      {/* Full-screen Night mobile menu sheet */}
      {menuOpen && (
        <div
          id="mobile-nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          data-surface="dark"
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-night px-6 py-7 text-white lg:hidden"
        >
          <div className="flex items-center justify-between">
            <Logo size="sm" markColor="var(--lime)" textColor="#ffffff" />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 px-4 font-mono text-xs uppercase tracking-[0.18em] text-white"
            >
              Close
            </button>
          </div>

          <nav aria-label="Mobile sections" className="-mx-6 flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-6">
            {NAV_LINKS.map((item, idx) => (
              <Link
                key={item.href}
                href={hrefFor(item.href)}
                onClick={(e) => handleAnchor(e, item.href)}
                className="flex min-h-[48px] items-baseline gap-4 border-b border-white/10 pb-2 font-display text-3xl font-extrabold tracking-[-0.04em] text-white transition-colors hover:text-lime"
              >
                <span className="font-mono text-xs tracking-[0.18em] text-lime">0{idx + 1}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-4">
            <ConnectButton href={hrefFor('#cta')} size="lg" className="w-full" onClick={(e) => handleAnchor(e, '#cta')} />
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">hello@auverta.studio</p>
          </div>
        </div>
      )}
    </>
  )
}
