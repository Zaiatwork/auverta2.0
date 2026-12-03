import Image from 'next/image'
import type { CSSProperties } from 'react'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// The logo itself, drawn inside a 190 x 30.77 box (Figma frame 26:2553): two-piece icon (logo-a + logo-b SVGs)
// and the AUVERTA wordmark (Boldonse text). Shared by the header Logo and the preloader's logo phase.
// tone "light" = lime icon + white wordmark for dark backgrounds (same SVG files, used as masks).
export const LOGO_BOX = { w: 190, h: 30.773 }
const PIECES = [
  { src: '/hero/logo-a.svg', inset: '1.79% 87.16% 3.47% 0' },
  { src: '/hero/logo-b.svg', inset: '0 82.76% 5.52% 4.35%' },
]
const mask = (src: string): CSSProperties => {
  const m = `url(${BASE}${src}) center / 100% 100% no-repeat`
  return { mask: m, WebkitMask: m }
}

export default function LogoMark({ tone = 'ink' }: { tone?: 'ink' | 'light' }) {
  return (
    <>
      <span data-logo-icon className="absolute inset-0">
        {PIECES.map((p) => tone === 'light'
          ? <span key={p.src} className="absolute bg-lime" style={{ inset: p.inset, ...mask(p.src) }} />
          : (
            <span key={p.src} className="absolute" style={{ inset: p.inset }}>
              <Image src={p.src} alt="" fill unoptimized className="max-w-none" />
            </span>
          ))}
      </span>
      <span data-logo-word className={`absolute left-[21.61%] top-[-1%] whitespace-nowrap font-display text-[22.012px] leading-normal ${tone === 'light' ? 'text-white' : 'text-logo-ink'}`}>AUVERTA</span>
    </>
  )
}
