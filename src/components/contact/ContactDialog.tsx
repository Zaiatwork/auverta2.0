'use client'

import { useEffect, type RefObject } from 'react'
import ContactForm from '@/components/contact/ContactForm'
import { getLenis, gsap, prefersReducedMotion } from '@/src/lib/motion'

// Full-page contact form in a native <dialog>: focus trap, Esc to close and the top layer come for free.
export function ContactDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    const onClose = () => getLenis()?.start()
    d.addEventListener('close', onClose)
    return () => d.removeEventListener('close', onClose)
  }, [dialogRef])

  return (
    <dialog
      ref={dialogRef}
      data-lenis-prevent
      aria-label="Contact form"
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-fog p-0 text-night backdrop:bg-night/40"
    >
      <form method="dialog" className="fixed right-5 top-6 z-10 md:right-8">
        <button className="min-h-[44px] font-mono text-xs uppercase tracking-[0.2em] text-night transition-colors hover:text-violet">
          Close
        </button>
      </form>
      <ContactForm />
    </dialog>
  )
}

export function openContact(d: HTMLDialogElement | null) {
  if (!d || d.open) return
  d.showModal()
  getLenis()?.stop()
  if (!prefersReducedMotion()) {
    gsap.fromTo(d, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' })
  }
}
