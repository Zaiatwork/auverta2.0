'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { REEL_CARDS } from '@/content/reel'
import { scrollToTarget } from '@/src/lib/motion'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Endless strip of studio cards; pauses on hover, static under reduced motion (globals.css).
export function ShowcaseReel({ className = '' }: { className?: string }) {
  const isHome = usePathname() === '/'
  // Hash links scroll on the home page and navigate there from other pages
  const hrefFor = (href: string) => (href.startsWith('#') && !isHome ? `/${href}` : href)
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!isHome || !href.startsWith('#')) return
    e.preventDefault()
    scrollToTarget(href, 1.25, -24)
  }

  return (
    <div className={`auverta-marquee-wrap overflow-hidden ${className}`} aria-label="Recent studio showcase strip">
      <div className="auverta-marquee-track items-stretch gap-5 pl-5">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-stretch gap-5" aria-hidden={dup === 1}>
            {REEL_CARDS.map((card) => (
              <Link
                key={`${dup}-${card.id}`}
                href={hrefFor(card.href)}
                tabIndex={dup === 1 ? -1 : undefined}
                onClick={(e) => onClick(e, card.href)}
                title={`${card.title} — ${card.tag}`}
                className="group relative block w-[210px] shrink-0 overflow-hidden rounded-[6px] border border-night/10 transition-all duration-300 hover:-translate-y-1 hover:border-night/30 sm:w-[240px] md:w-[260px]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${BASE}${card.image}`}
                    alt={dup === 0 ? card.title : ''}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
