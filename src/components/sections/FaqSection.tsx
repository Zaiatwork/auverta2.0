'use client'

import { useEffect, useRef, useState } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion } from '@/src/lib/motion'

interface FaqItem {
  q: string
  a: string
  draft?: boolean
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'What does Auverta do?',
    a: 'We bring brand strategy, visual identity, websites and creative marketing together. One connected team, from the first big question to the final little detail.',
  },
  {
    // DRAFT
    q: 'Who do you work with?',
    a: 'Ambitious startups, growing small businesses and established brands ready for a sharper point of view — founders and teams who care about craft and momentum.',
    draft: true,
  },
  {
    // DRAFT
    q: 'How long does a project take?',
    a: 'Most brand and website engagements run four to eight weeks from kick-off to launch, with focused sprints when you need to move even faster.',
    draft: true,
  },
  {
    // DRAFT
    q: 'Can we start with just one thing?',
    a: 'Yes. Start with brand, web, or growth alone — everything we build is modular so it connects cleanly whenever you are ready for the next piece.',
    draft: true,
  },
  {
    // DRAFT
    q: 'How do we get started?',
    a: 'Drop us a note with what you are building and where you want to take it. We reply within two business days with clear next steps — no drawn-out pitch theatre.',
    draft: true,
  },
]

export default function FaqSection() {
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
      className="bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* Left: Eyebrow and title */}
        <div className="flex flex-col items-start">
          <div data-auva-keepout data-tour-target="faq-title">
            <WordReveal
              as="h2"
              ariaLabel="Curious? We like that."
              className="text-[clamp(44px,6vw,88px)] text-night"
              lines={[
                { segments: [{ text: 'Curious?' }] },
                { segments: [{ text: 'We (like) that.', className: 'text-violet' }] },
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
                    <p
                      data-faq-inner
                      className="pb-6 pr-8 text-base leading-[1.6] text-night/75"
                    >
                      {item.a}
                    </p>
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
