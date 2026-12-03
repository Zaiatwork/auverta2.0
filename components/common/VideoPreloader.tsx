'use client'

import { useEffect, useRef, useState } from 'react'
import { PRELOADER_KEY } from '@/lib/preloader'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const LIFT_LEAD_S = 0.35 // start lifting this long before the video ends: its last 0.5 s is a fade to black
const START_FAILSAFE_MS = 8000 // video never started playing: do not trap the visitor
const STALL_GRACE_MS = 1500 // extra time after the expected end before giving up on a stalled video
const HERO_LEAD_MS = 250 // hero intro starts this long after the lift begins (the headline is revealed ~0.5 s in)
const SCROLL_KEYS = new Set([' ', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp'])

// Full-screen intro video. Plays once per browser session, then the black curtain lifts while the hero animates in.
// html[data-preloader] is set by the inline script in app/layout.tsx: "on" = video playing, "lift" = curtain moving.
export default function VideoPreloader() {
  const [gone, setGone] = useState(false) // fully removed
  const [leaving, setLeaving] = useState(false) // lift running
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const html = document.documentElement
    const v = video.current
    if (!v || html.dataset.preloader !== 'on') return // intro not playing this load: CSS already hides the curtain

    let done = false
    let raf = 0
    let timer = 0
    let heroTimer = 0

    // Block scrolling while the video plays, but keep the scrollbar: toggling overflow shifted the page ~15px at the cut.
    const stop = (e: Event) => e.preventDefault()
    const stopKey = (e: KeyboardEvent) => { if (SCROLL_KEYS.has(e.key)) e.preventDefault() }
    const unlock = () => {
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchmove', stop)
      window.removeEventListener('keydown', stopKey)
    }
    window.addEventListener('wheel', stop, { passive: false })
    window.addEventListener('touchmove', stop, { passive: false })
    window.addEventListener('keydown', stopKey)

    const lift = () => {
      if (done) return
      done = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      try { sessionStorage.setItem(PRELOADER_KEY, '1') } catch { /* private mode: it just plays again next visit */ }
      unlock()
      if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' }) // scrollbar-drag during the video
      setLeaving(true)
      heroTimer = window.setTimeout(() => { html.dataset.preloader = 'lift' }, HERO_LEAD_MS) // releases the paused hero intro
    }

    // rAF, not timeupdate: timeupdate only fires ~4x a second, too coarse to land on the fade.
    // Stall check is measured from the last frame the video moved, so buffering on a slow network never cuts it mid-play.
    let lastTime = -1
    let movedAt = 0
    const watch = () => {
      const now = performance.now()
      if (v.currentTime !== lastTime) { lastTime = v.currentTime; movedAt = now }
      if (v.duration && v.currentTime >= v.duration - LIFT_LEAD_S) { lift(); return }
      const left = (v.duration - v.currentTime) * 1000
      if (now - movedAt > (Number.isFinite(left) ? left : 6000) + STALL_GRACE_MS) { lift(); return } // stuck for good
      raf = requestAnimationFrame(watch)
    }
    const onPlaying = () => {
      clearTimeout(timer)
      raf = requestAnimationFrame(watch)
    }

    timer = window.setTimeout(lift, START_FAILSAFE_MS)
    v.addEventListener('playing', onPlaying, { once: true })
    v.addEventListener('ended', lift)
    v.addEventListener('error', lift)
    v.play().catch(lift) // autoplay blocked

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      clearTimeout(heroTimer)
      unlock()
      v.removeEventListener('playing', onPlaying)
      v.removeEventListener('ended', lift)
      v.removeEventListener('error', lift)
    }
  }, [])

  if (gone) return null
  return (
    <div
      aria-hidden="true"
      onTransitionEnd={(e) => {
        if (!leaving || e.target !== e.currentTarget) return
        delete document.documentElement.dataset.preloader
        setGone(true)
      }}
      // bg-black = the video's own black, so there is no colour jump before the first frame
      className={`preloader-curtain fixed inset-0 z-[300] bg-black will-change-[transform,translate] transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${leaving ? '-translate-y-full' : 'translate-y-0'}`}
    >
      <video
        ref={video}
        src={`${BASE}/video/preloader.mp4`}
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-cover"
      />
    </div>
  )
}
