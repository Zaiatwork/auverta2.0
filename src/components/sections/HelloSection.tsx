'use client'

import { useRef } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { scrollToTarget } from '@/src/lib/motion'

export default function HelloSection() {
  const sectionRef = useRef<HTMLElement>(null)
  useWordReveal(sectionRef)

  return (
    <section
      id="hello"
      ref={sectionRef}
      className="bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(80px,12vw,160px)] text-night"
    >
      <div className="mx-auto max-w-[1280px]">
        <div data-auva-keepout data-tour-target="hello-title" className="max-w-[960px]">
          <WordReveal
            as="h2"
            ariaLabel="Not another agency. Your next unfair advantage."
            className="text-[clamp(44px,6vw,88px)] text-night"
            lines={[
              { segments: [{ text: 'Not another agency.' }] },
              {
                segments: [
                  { text: 'Your next ' },
                  { text: '(unfair) advantage.', className: 'text-violet' },
                ],
              },
            ]}
          />
        </div>

        <div
          data-auva-keepout
          data-body-reveal
          className="mt-12 grid gap-8 md:grid-cols-2 md:gap-12"
        >
          <p className="text-base leading-[1.6] text-night/80 md:text-lg">
            We&apos;re a curious bunch of thinkers, makers and slightly obsessive detail people.
            We connect the dots between who you are and who you could become.
          </p>
          <p className="text-base leading-[1.6] text-night/80 md:text-lg">
            No complicated layers. No one-size-fits-all. Just sharp thinking, good energy and
            work that actually moves your business forward.
          </p>
        </div>

        <div data-body-reveal className="mt-10">
          <a
            href="#super-powers"
            data-tour-target="hello-link"
            onClick={(e) => {
              e.preventDefault()
              scrollToTarget('#super-powers', 1.25, -24)
            }}
            className="group inline-flex min-h-[44px] items-center gap-2.5 text-base font-semibold text-night underline decoration-violet decoration-2 underline-offset-4 transition-colors hover:text-violet"
          >
            <span>A little more about what we do</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-300 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
