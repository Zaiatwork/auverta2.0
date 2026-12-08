'use client'

import { useRef } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { ContactDialog, openContact } from '@/src/components/contact/ContactDialog'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { SITE } from '@/content/site'

// home: the home page's Contact words; service pages keep the "follow it" invitation.
export default function CtaSection({ home = false }: { home?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useWordReveal(sectionRef)

  return (
    <section
      id="cta"
      ref={sectionRef}
      className="bg-white px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night"
    >
      <div className="mx-auto grid max-w-[1280px] items-end gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div data-auva-keepout>
          {home ? (
            <WordReveal
              as="h2"
              ariaLabel="Let's make something good."
              className="text-[clamp(44px,6vw,88px)] text-night"
              lines={[
                { segments: [{ text: "Let's make" }] },
                { segments: [{ text: 'something' }, { text: '(good).', className: 'text-violet' }] },
              ]}
            />
          ) : (
            <WordReveal
              as="h2"
              ariaLabel="Got a good feeling? Let's follow it."
              className="text-[clamp(44px,6vw,88px)] text-night"
              lines={[
                { segments: [{ text: 'Got a good' }] },
                {
                  segments: [
                    { text: 'feeling? ' },
                    { text: "Let's (follow) it.", className: 'text-violet' },
                  ],
                },
              ]}
            />
          )}
        </div>

        <div className="flex flex-col items-start lg:items-end lg:text-right">
          <p data-body-reveal className="max-w-[36ch] text-lg leading-[1.6] text-night/75">
            {home ? (
              <>
                Got an idea, half an idea, or a feeling that your brand could be doing more? Tell us. A
                real human will write back.
              </>
            ) : (
              <>A big idea. A little question. A &lsquo;what if&rsquo;. We&apos;d love to hear it.</>
            )}
          </p>
          <div data-body-reveal className="mt-8">
            <ConnectButton
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                openContact(dialogRef.current)
              }}
              size="lg"
              data-tour-target="cta-button"
            />
          </div>
          {home && (
            <div data-body-reveal className="mt-8 space-y-1 text-sm text-night/70">
              <p>
                Prefer the old-school way? Say hi at{' '}
                <a href={`mailto:${SITE.email}`} className="underline underline-offset-4 hover:text-violet">
                  {SITE.email}
                </a>
              </p>
              <p>
                Come hang out with us:{' '}
                {SITE.social.map((s, i) => (
                  <span key={s.href}>
                    {i > 0 && ' · '}
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-violet">
                      {s.label}
                    </a>
                  </span>
                ))}
              </p>
            </div>
          )}
        </div>
      </div>

      <ContactDialog dialogRef={dialogRef} />
    </section>
  )
}
