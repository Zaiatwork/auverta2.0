'use client'

import { useEffect, useRef, useState } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'
import { Placeholder } from '@/src/components/lp/Placeholder'
import { HOME_FAQ, HOME_FAQ_TITLE, FAQ_ACCENT_LINE } from '@/content/faq'
import type { Faq } from '@/types/content'

// One FAQ design for every page. Each page passes its own questions and first heading line (words in content/).
export default function FaqSection({
  items = HOME_FAQ,
  title = HOME_FAQ_TITLE,
}: {
  items?: (Faq & { draft?: boolean })[]
  title?: string
}) {
  const FAQ_ITEMS = items
  const sectionRef = useRef<HTMLElement>(null)
  const answerRefs = useRef<(HTMLDivElement | null)[]>([])
  const [openIndex, setOpenIndex] = useState<number>(0)

  useWordReveal(sectionRef)

  useEffect(() => {
    ensureGsap()
    const reduced = prefersReducedMotion()
    const activePanel = answerRefs.current[openIndex]
    if (!activePanel || reduced) return

    const inner = activePanel.querySelector<HTMLElement>('[data-faq-inner]')
    if (!inner) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' },
      )
    }, activePanel)

    return () => ctx.revert()
  }, [openIndex])

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx))
  }

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="bg-paper px-[clamp(20px,5vw,72px)] pt-[clamp(52px,6.5vw,88px)] pb-[clamp(24px,3vw,40px)] text-night"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* Left: Eyebrow and title */}
        <div className="flex flex-col items-start">
          <div data-auva-keepout data-tour-target="faq-title">
            <WordReveal
              as="h2"
              ariaLabel={`${title} ${FAQ_ACCENT_LINE[0]} ${FAQ_ACCENT_LINE[1].replace(/[()]/g, '')}`}
              className="text-[clamp(44px,6vw,88px)] text-night"
              lines={[
                { segments: [{ text: title }] },
                { segments: [{ text: FAQ_ACCENT_LINE[0] }, { text: FAQ_ACCENT_LINE[1], className: 'text-violet' }] },
              ]}
            />
          </div>
        </div>

        {/* Right: Accordion, one open at a time, first open */}
        <div data-auva-keepout data-body-reveal className="border-t border-night/15">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx
            const panelId = `faq-panel-${idx}`
            return (
              <div
                key={item.q}
                data-tour-target={idx === 0 ? 'faq-first-row' : undefined}
                className="border-b border-night/15"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(idx)}
                  className="flex min-h-[64px] w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-violet"
                >
                  <span className="font-display text-xl font-extrabold tracking-[-0.03em] text-night md:text-2xl">
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-night/20 font-mono text-lg font-medium text-night transition-colors"
                  >
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                <div
                  id={panelId}
                  ref={(el) => {
                    answerRefs.current[idx] = el
                  }}
                  aria-hidden={!isOpen}
                  className="grid transition-[grid-template-rows] duration-300 ease-out"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                  }}
                >
                  <div className="overflow-hidden">
                    <div data-faq-inner className="pb-6 pr-8">
                      <p className="text-base leading-[1.6] text-night/75">{item.a}</p>
                      {item.draft && (
                        <div className="mt-3">
                          <Placeholder>Draft answer</Placeholder>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
