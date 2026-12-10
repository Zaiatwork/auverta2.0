'use client'

// Lab copy of sections/AboutSection: same copy and layout, but the opening line is a tagged statement
// (struck-out "agency talk", the good stuff in pills), like a marked-up proof. Home page keeps the original.
import { useEffect, useRef, type ReactNode } from 'react'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { ensureGsap, gsap, prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'

/** Word with a marker line through it; the line is a scaleX span so only transform animates. */
function Struck({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block text-night/45">
      {children}
      <span
        data-strike
        aria-hidden="true"
        className="absolute top-[52%] -right-1 -left-1 h-[3px] origin-left -rotate-2 rounded-full bg-pink"
      />
    </span>
  )
}

function Tag({ children, kind }: { children: ReactNode; kind: 'pill' | 'oval' }) {
  return (
    <span
      data-tag
      className={
        kind === 'pill'
          ? 'mx-0.5 inline-block -rotate-2 rounded-full border-2 border-night bg-lime px-3 leading-[1.35] text-night shadow-[3px_3px_0_var(--night)]'
          : 'mx-0.5 inline-block rotate-2 rounded-[50%] border-2 border-violet px-3 leading-[1.35] text-violet'
      }
    >
      {children}
    </span>
  )
}

export default function LabAbout() {
  const sectionRef = useRef<HTMLElement>(null)

  useWordReveal(sectionRef)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    ensureGsap()
    if (prefersReducedMotion()) return

    const items = section.querySelectorAll<HTMLElement>('[data-about-reveal]')
    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: section, start: 'top 86%', once: true } },
      )
      // Mark-up pass: strike the agency talk, then pop the tags in
      gsap
        .timeline({ scrollTrigger: { trigger: section, start: 'top 70%', once: true }, delay: 0.35 })
        .from('[data-strike]', { scaleX: 0, duration: 0.45, stagger: 0.18, ease: 'power2.inOut' })
        .from('[data-tag]', { scale: 0.4, opacity: 0, duration: 0.5, stagger: 0.14, ease: 'back.out(2.6)' }, '-=0.1')
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative border-t border-night/10 bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night"
    >
      <div className="mx-auto grid max-w-[1280px] items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        <div data-auva-keepout className="flex flex-col items-start">
          <WordReveal
            as="h2"
            ariaLabel="Not another agency."
            className="max-w-[14ch] text-[clamp(40px,5.4vw,78px)] text-night"
            lines={[
              { segments: [{ text: 'Not another' }] },
              { segments: [{ text: 'agency.', className: 'text-violet' }] },
            ]}
          />
          <p data-about-reveal className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">
            Auverta. Say it: aw-VUR-tuh.
          </p>
        </div>

        <div data-auva-keepout className="flex max-w-[54ch] flex-col items-start lg:pt-9">
          <p data-about-reveal className="text-[clamp(20px,1.9vw,28px)] font-medium leading-[1.5] text-night">
            Agencies love <Struck>big words</Struck> and <Struck>bigger slide decks</Struck>. We love{' '}
            <Tag kind="pill">good ideas</Tag> and <Tag kind="oval">straight talk</Tag>.
          </p>

          <p data-about-reveal className="mt-6 text-base leading-[1.68] text-night/70 md:text-lg">
            We&rsquo;re a small team of curious thinkers and detail-obsessed makers, and we treat every
            brand like it&rsquo;s the only one in the room. No cookie-cutter plans. No jargon. Just
            fresh thinking, made with care, made for you.
          </p>

          <div data-about-reveal className="mt-8">
            <a
              href="#super-powers"
              onClick={(e) => {
                e.preventDefault()
                scrollToTarget('#super-powers', 1.25, 0)
              }}
              className="group inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap border-b border-night/25 pb-1.5 text-sm font-semibold text-night transition-colors duration-200 hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              <span>See what we&rsquo;re good at</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                &rarr;
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
