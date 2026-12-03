'use client'

import type { ReactNode } from 'react'

export const OPEN_CONTACT = 'auverta:open-contact'

// Opens the home contact panel (ContactCta). Real #contact link underneath, so it still scrolls there without JS
// or on a page that has no panel.
export default function OpenContact({ href = '#contact', className, children }: { href?: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (!document.getElementById('contact-panel')) return
        e.preventDefault()
        window.dispatchEvent(new Event(OPEN_CONTACT))
      }}
    >
      {children}
    </a>
  )
}
