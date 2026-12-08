'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SITE } from '@/content/site'
import { CONTACT } from '@/content/contact'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// Full-page form: giant heading with a photo before the second line, label-left / huge-field-right rows,
// interest pills, policy line bottom-left and Send bottom-right.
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

  const row = 'grid items-start gap-1 py-2 md:grid-cols-[8rem_1fr] md:gap-6'
  const label = 'font-mono text-xs uppercase tracking-[0.18em] text-night md:pt-[0.9em]'
  const field =
    'w-full bg-transparent font-display text-[clamp(30px,3.3vw,58px)] font-extrabold uppercase leading-[1.05] tracking-[-0.04em] text-night outline-none placeholder:text-night/20 focus-visible:placeholder:text-night/35 max-md:placeholder:text-[16px]'

  return (
    <div className="flex min-h-dvh flex-col px-5 pb-6 pt-6 text-night md:px-6">
      <h2 className="pr-16 md:pr-24 font-display text-[clamp(44px,8.4vw,140px)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em]">
        {CONTACT.title[0]}
        <br />
        <span className="inline-flex items-center gap-[0.12em]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, unoptimized */}
          <img src={`${BASE}/images/branding.webp`} alt="" className="h-[0.8em] w-[1.15em] rounded-md object-cover" />
          {CONTACT.title[1]}
        </span>
      </h2>

      <form onSubmit={onSubmit} className="mt-6 flex flex-1 flex-col">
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
          <legend className="sr-only">{CONTACT.interestLabel} {CONTACT.interestHint}</legend>
          <span aria-hidden className={label}>{CONTACT.interestLabel}</span>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <p aria-hidden className="w-full font-mono text-xs text-night/55">{CONTACT.interestHint}</p>
            {CONTACT.interests.map((o) => (
              <label key={o} className="cursor-pointer">
                <input type="radio" name="interest" value={o} className="peer sr-only" />
                <span className="block rounded-md bg-night/10 px-2.5 py-1 font-display text-[clamp(18px,1.9vw,30px)] font-extrabold uppercase tracking-[-0.03em] text-night/30 transition-colors peer-checked:bg-night peer-checked:text-fog peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-violet hover:text-night/60">
                  {o}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={`${row} mt-4`}>
          <label htmlFor="c-msg" className={label}>Message</label>
          <textarea id="c-msg" name="message" rows={2} placeholder={CONTACT.placeholders.message} className={`${field} resize-none`} />
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-10">
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-night">
            <p>
              {CONTACT.consent} (Here&rsquo;s our{' '}
              <Link href="/privacy" className="border-b border-dashed border-night/50 hover:text-violet">Privacy Policy</Link>.)
            </p>
            <p role="status" className="mt-2 max-w-[60ch] normal-case tracking-normal text-night/55">
              {sent ? 'Opening your email app…' : CONTACT.mailtoNote}
            </p>
          </div>
          <button type="submit" className="rounded-lg bg-night px-3 py-1 font-display text-[clamp(24px,2.2vw,36px)] font-extrabold uppercase tracking-[-0.04em] text-fog transition-colors hover:bg-violet">
            {CONTACT.send}
          </button>
        </div>
      </form>
    </div>
  )
}
