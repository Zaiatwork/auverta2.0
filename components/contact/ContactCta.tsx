'use client'

import { useEffect, useRef, useState } from 'react'
import { CONTACT } from '@/content/contact'
import ContactForm from './ContactForm'
import { OPEN_CONTACT } from './OpenContact'
import SectionHeading from '@/components/ui/SectionHeading'
import { EYEBROW } from '@/content/sections'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Studio Namma pattern: a "Let's talk" band. Say hello drops the whole form down from the top
// and covers the page. It is a panel, not a popup: no dimmed box, the page itself is replaced.
export default function ContactCta() {
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const first = useRef(false) // true while the panel is open or has just closed
  const returnTo = useRef<HTMLElement | null>(null) // whatever opened the panel gets focus back on close
  const show = () => { returnTo.current = document.activeElement as HTMLElement | null; setOpen(true) }

  // hero / header buttons open the same panel through an event (see OpenContact)
  useEffect(() => {
    const onOpen = () => { returnTo.current = document.activeElement as HTMLElement | null; setOpen(true) }
    window.addEventListener(OPEN_CONTACT, onOpen)
    return () => window.removeEventListener(OPEN_CONTACT, onOpen)
  }, [])

  useEffect(() => {
    // skip the initial render (StrictMode runs effects twice, so track "was open" instead of "first run")
    if (!open && !first.current) return
    first.current = open
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (open) {
      const t = setTimeout(() => panel.current?.querySelector<HTMLElement>('input')?.focus(), 500)
      const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
      window.addEventListener('keydown', esc)
      return () => { clearTimeout(t); window.removeEventListener('keydown', esc) }
    }
    ;(returnTo.current?.isConnected ? returnTo.current : opener.current)?.focus()
  }, [open])

  // restore scroll if the page unmounts while open
  useEffect(() => () => { document.documentElement.style.overflow = '' }, [])

  return (
    <section id="contact" className="grid min-h-svh items-center bg-fog px-layout py-section text-night">
      <div className="mx-auto grid w-full max-w-content gap-s6 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-s8">
      <SectionHeading
        eyebrow={EYEBROW.contact}
        size="h1"
        className="rise"
        titleClassName="md:whitespace-nowrap"
        title={<>
          {CONTACT.cta[0]}<br />
          <span className="inline-flex flex-wrap items-center gap-s2">
            {/* em sizes: the photo scales with the headline (art direction) */}
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, unoptimized */}
            <img src={`${BASE}/images/workflow/team-card.jpg`} alt="" width={145} height={90} loading="lazy" decoding="async" className="h-[0.9em] w-[1.45em] rounded-[0.08em] object-cover" />
            {CONTACT.cta[1]}
          </span>
        </>}
      />
      <div className="rise">
        {/* premotio final CTA (design-spec/start.json): 16px/600 line, then a 52px pill button */}
        <p className="max-w-caption-w text-caption font-semibold">{CONTACT.pitch}</p>
        <button
          ref={opener}
          type="button"
          aria-expanded={open}
          aria-controls="contact-panel"
          onClick={show}
          className="group mt-s4 inline-flex h-btn-lg-h items-center gap-btn-gap rounded-pill bg-night px-btn-lg-x text-link font-medium text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night"
        >
          {CONTACT.button}
          <span aria-hidden className="transition-transform duration-(--duration-base) group-hover:translate-x-1.5">→</span>
        </button>
      </div>
      </div>

      <div
        ref={panel}
        id="contact-panel"
        role="dialog"
        aria-label="Contact form"
        // inert: closed panel is skipped by keyboard and screen readers
        inert={!open}
        className={`fixed inset-0 z-[100] overflow-y-auto bg-fog transition-transform duration-(--duration-slow) ease-in-out-quart motion-reduce:transition-none ${open ? 'translate-y-0' : '-translate-y-full'}`}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="fixed right-layout top-nav-top z-10 h-btn-h rounded-pill bg-night px-btn-x text-nav font-medium text-white transition-colors hover:bg-violet"
        >
          Close ✕
        </button>
        <ContactForm />
      </div>
    </section>
  )
}
