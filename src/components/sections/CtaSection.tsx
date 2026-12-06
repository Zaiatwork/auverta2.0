'use client'

import { useRef } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { ContactDialog, openContact } from '@/src/components/contact/ContactDialog'
import { useWordReveal } from '@/src/hooks/useWordReveal'

export default function CtaSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useWordReveal(sectionRef)

  return (
    <section
      id="cta"
      ref={sectionRef}
      data-surface="dark"
      className="bg-violet px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-white"
    >
      <div className="mx-auto grid max-w-[1280px] items-end gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div data-auva-keepout>
          <WordReveal
            as="h2"
            ariaLabel="Got a good feeling? Let's follow it."
            className="text-[clamp(44px,6vw,88px)] text-white"
            lines={[
              { segments: [{ text: 'Got a good' }] },
              {
                segments: [
                  { text: 'feeling? ' },
                  { text: "Let's (follow) it.", className: 'text-lime' },
                ],
              },
            ]}
          />
        </div>

        <div className="flex flex-col items-start lg:items-end lg:text-right">
          <p data-body-reveal className="max-w-[36ch] text-lg leading-[1.6] text-white/90">
            A big idea. A little question. A &lsquo;what if&rsquo;. We&apos;d love to hear it.
          </p>
          <div data-body-reveal className="mt-8">
            <ConnectButton
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                openContact(dialogRef.current)
              }}
              variant="white"
              size="lg"
              data-tour-target="cta-button"
            />
          </div>
        </div>
      </div>

      <ContactDialog dialogRef={dialogRef} />
    </section>
  )
}
