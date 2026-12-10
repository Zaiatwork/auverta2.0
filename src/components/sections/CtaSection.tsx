'use client'

import { useRef } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { ShowcaseReel } from '@/src/components/ui/ShowcaseReel'
import { ContactDialog, openContact } from '@/src/components/contact/ContactDialog'
import { useWordReveal } from '@/src/hooks/useWordReveal'

// home: the home page's Contact words; service pages keep the "follow it" invitation.
export default function CtaSection({ home = false }: { home?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useWordReveal(sectionRef)

  return (
    <section
      id="cta"
      ref={sectionRef}
      className="bg-paper pt-[clamp(24px,3vw,44px)] pb-[clamp(32px,4vw,56px)] text-night"
    >
      {/* Same 0.85/1.15 grid as the FAQ above, so the copy row continues its right column and rule */}
      <div className="mx-auto grid max-w-[1280px] gap-y-8 px-[clamp(20px,5vw,72px)] box-content lg:grid-cols-[0.85fr_1.15fr] lg:gap-x-16 lg:gap-y-10">
        <div data-auva-keepout className="lg:col-span-2">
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

        <div className="flex flex-col items-start gap-8 border-t border-night/15 pt-8 md:flex-row md:items-center md:justify-between lg:col-start-2">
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
          <div data-body-reveal className="shrink-0">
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
        </div>
      </div>

      <div data-body-reveal>
        <ShowcaseReel className="mt-[clamp(40px,5vw,72px)] py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]" />
      </div>

      <ContactDialog dialogRef={dialogRef} />
    </section>
  )
}
