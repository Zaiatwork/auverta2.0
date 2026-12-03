'use client'

import { useEffect, useRef, type ReactNode } from 'react'

const EDGE = 17 // side gap in px, same as the NAMMA reference
const STRETCH_RATIO = 3.1 // final wordmark width : height, measured on the NAMMA reference (1820 x 580)

const GLYPH_BOX = 0.9 // glyph height / text box height at leading 1.3 (eyeballed)

// Edge-to-edge wordmark pinned above the bottom bar. It starts flat and is stretched taller as you
// scroll, until it fills the screen. Children = the bottom bar, pinned underneath it.
export default function FooterWordmark({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const w = wrap.current
    const t = text.current
    const b = pin.current
    if (!w || !t || !b) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0

    const fit = () => {
      t.style.fontSize = '100px'
      const r = document.createRange()
      r.selectNodeContents(t) // text width itself; the box can be wider than the glyphs
      t.style.fontSize = `${((w.clientWidth - 2 * EDGE) / r.getBoundingClientRect().width) * 100}px`
    }
    const update = () => {
      raf = 0
      const vh = innerHeight
      const p = still ? 1 : Math.min(1, Math.max(0, (vh - w.getBoundingClientRect().top) / w.offsetHeight))
      const fill = (vh - (b.offsetHeight - t.offsetHeight) - 100) / t.offsetHeight
      const limit = w.clientWidth / STRETCH_RATIO / (t.offsetHeight * GLYPH_BOX)
      const full = Math.min(fill, limit)
      t.style.transform = `scaleY(${Math.max(0.02, p * full)})`
    }
    const onScroll = () => { raf ||= requestAnimationFrame(update) }
    const onResize = () => { fit(); onScroll() }

    document.fonts.ready.then(onResize)
    onResize()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
    }
  }, [])

  return (
    // -mx-layout: break out of the footer's side padding to run edge to edge
    <div ref={wrap} className="relative -mx-layout mt-section flex h-screen flex-col justify-end">
      <div ref={pin} className="sticky bottom-0">
        <p
          ref={text}
          aria-hidden
          className="relative z-10 mb-4 ml-[17px] inline-block origin-bottom select-none whitespace-nowrap font-display uppercase leading-[1.3] text-lime"
        >
          Auverta
        </p>
        {children}
      </div>
    </div>
  )
}
