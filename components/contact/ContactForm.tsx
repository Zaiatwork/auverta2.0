'use client'

import { useState } from 'react'
import { SITE } from '@/content/site'
import { CONTACT } from '@/content/contact'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Layout follows the Studio Namma contact form: giant heading with a photo capsule between the words,
// then label-left / huge-field-right rows, radio pills for the interest and one Send button.
export default function ContactForm() {
  const [sent, setSent] = useState(false)

  // shortcut: no backend yet, Send opens the visitor's email app. Swap for a real endpoint when one exists.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const body = ['name', 'email', 'phone', 'interest', 'message'].map((k) => `${k}: ${d.get(k) ?? ''}`).join('\n')
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('New project enquiry')}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const row = 'grid items-baseline gap-2 border-b border-night/20 py-5 md:grid-cols-[9rem_1fr] md:gap-8 md:py-[1.6vw]'
  // premotio scales: 15px/500 muted labels, 24-36px/500 inputs (feature titles), headline for the title
  const label = 'text-nav font-medium text-night/60'
  const field = 'w-full bg-transparent text-feature font-medium text-night outline-none placeholder:text-night/25'

  return (
    <div className="px-layout pb-[12vh] pt-[16vh] text-night">
      <h2 className="font-headline text-headline leading-headline-display uppercase">
        {CONTACT.title[0]}<br />
        <span className="inline-flex items-center gap-[2vw]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, unoptimized */}
          <img src={`${BASE}/images/branding.webp`} alt="" className="h-[0.95em] w-[2.4em] rounded-full object-cover" />
          {CONTACT.title[1]}
        </span>
      </h2>

      <form onSubmit={onSubmit} className="mt-[7vh] border-t border-night/20">
        <div className={row}>
          <label htmlFor="c-name" className={label}>Name</label>
          <input id="c-name" name="name" autoComplete="name" placeholder={CONTACT.placeholders.name} className={field} />
        </div>
        <div className={row}>
          <label htmlFor="c-email" className={label}>Email</label>
          <input id="c-email" name="email" type="email" required autoComplete="email" placeholder={CONTACT.placeholders.email} className={field} />
        </div>
        <div className={row}>
          <label htmlFor="c-phone" className={label}>Phone</label>
          <input id="c-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="^\+?[0-9 ()\-]{6,}$" placeholder={CONTACT.placeholders.phone} className={field} />
        </div>
        <fieldset className={row}>
          <legend className="sr-only">Interest</legend>
          <span aria-hidden className={label}>Interest</span>
          <div className="flex flex-wrap gap-3">
            {CONTACT.interests.map((o) => (
              <label key={o} className="cursor-pointer">
                <input type="radio" name="interest" value={o} className="peer sr-only" />
                <span className="block rounded-pill border border-night/25 px-chip-x py-chip-y text-nav font-medium text-night/60 transition-colors peer-checked:border-night peer-checked:bg-night peer-checked:text-fog peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-violet">
                  {o}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={row}>
          <label htmlFor="c-msg" className={label}>Message</label>
          <textarea id="c-msg" name="message" rows={2} placeholder={CONTACT.placeholders.message} className={`${field} resize-none`} />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <button type="submit" className="inline-flex h-btn-lg-h items-center rounded-pill bg-night px-btn-lg-x text-link font-medium text-fog transition-colors hover:bg-violet">
            Send
          </button>
          <p role="status" className="text-sm text-night/60">
            {sent ? 'Opening your email app…' : 'DRAFT: Send opens your email app until the form backend is connected.'}
          </p>
        </div>
      </form>
    </div>
  )
}
