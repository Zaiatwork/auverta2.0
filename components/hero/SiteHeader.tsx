'use client'
// Floating pill nav: fixed glass bar inside the page margins, logo left, links centre (from 1280px; below that a menu
// button), CTA right. Links use Auverta's lime underline sweep (NavLink). Slides away on scroll down, back on scroll up.
import { useEffect, useState } from 'react'
import Logo from './Logo'
import NavLink from './NavLink'
import MenuButton from './MenuButton'
import OpenContact from '@/components/contact/OpenContact'
import { HERO } from '@/content/hero'

const NUDGE = 4 // px of scroll in one direction before the bar reacts (ignores trackpad jitter)

export default function SiteHeader() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      if (y > innerHeight / 2 && y > last + NUDGE) setHidden(true)
      else if (y < last - NUDGE) setHidden(false)
      last = y
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed inset-x-layout top-nav-top z-[100]">
      {/* hidden = moved up by its own top offset + height, exactly off-screen (-76px at 1440) */}
      <div className={`relative flex h-nav-h items-center justify-between rounded-pill border border-hairline bg-glass pl-nav-pl pr-nav-pr backdrop-blur-glass transition-transform duration-(--duration-nav) ease-out-expo motion-reduce:transition-none ${hidden ? '-translate-y-[calc(var(--nav-top)+var(--spacing-nav-h))]' : ''}`}>
        {/* layout box shrinks with the scale, so the CTA and menu button keep their room on phones */}
        <div className="w-[calc(190px*var(--logo-scale))]">
          <div className="origin-left scale-(--logo-scale)"><Logo /></div>
        </div>
        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 gap-nav-gap xl:flex">
          {HERO.nav.map((l) => <NavLink key={l.label} href={l.href} label={l.label} />)}
        </nav>
        <div className="flex items-center gap-s1">
          <OpenContact href={HERO.cta.href}
            className="flex h-btn-h items-center gap-btn-gap whitespace-nowrap rounded-pill bg-pink px-btn-x text-nav font-medium text-night transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night">
            {HERO.cta.label} <span aria-hidden>→</span>
          </OpenContact>
          <MenuButton links={HERO.nav} />
        </div>
      </div>
    </header>
  )
}
