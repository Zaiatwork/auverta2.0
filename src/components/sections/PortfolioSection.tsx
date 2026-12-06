'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ConnectButton } from '@/src/components/ui/ConnectButton'
import CurvedWorkGallery, { type WorkGalleryItem } from '@/src/components/ui/CurvedWorkGallery'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { prefersReducedMotion, scrollToTarget } from '@/src/lib/motion'
import { PORTFOLIO_DISCIPLINES, PORTFOLIO_FLAG, PORTFOLIO_ITEMS, type PortfolioDiscipline } from '@/content/portfolio'

export default function PortfolioSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [activeDiscipline, setActiveDiscipline] = useState<PortfolioDiscipline>('All')
  const [viewMode, setViewMode] = useState<'curve' | 'grid'>('curve')
  const [activeWork, setActiveWork] = useState<WorkGalleryItem>(PORTFOLIO_ITEMS[0])
  const [selectedWork, setSelectedWork] = useState<WorkGalleryItem | null>(null)
  const [reduceMotion, setReduceMotion] = useState(false)

  useWordReveal(sectionRef)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceMotion(mq.matches || prefersReducedMotion())
    queueMicrotask(sync)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const filteredItems = useMemo(() => {
    if (activeDiscipline === 'All') return PORTFOLIO_ITEMS
    return PORTFOLIO_ITEMS.filter((item) => item.discipline === activeDiscipline)
  }, [activeDiscipline])

  useEffect(() => {
    if (!selectedWork) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedWork(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedWork])

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="relative bg-paper px-[clamp(20px,5vw,72px)] pt-3 pb-[clamp(52px,6.5vw,88px)] text-night"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Header + Filter Tabs + Curve/Grid Switch */}
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-night/12 pb-5">
          <div>
            <WordReveal
              as="h2"
              ariaLabel="Client work and outcomes."
              className="text-[clamp(28px,3.2vw,44px)] text-night"
              lines={[
                {
                  segments: [
                    { text: 'Client work &' },
                    { text: '(outcomes).', className: 'text-violet' },
                  ],
                },
              ]}
            />
            <p
              data-body-reveal
              className="mt-3 inline-block rounded-full border border-dashed border-night/30 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-night/70"
            >
              {PORTFOLIO_FLAG}
            </p>
          </div>

          <div data-body-reveal className="flex flex-wrap items-center gap-5 sm:gap-7">
            <div
              role="tablist"
              aria-label="Filter portfolio by discipline"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-x-5"
            >
              {PORTFOLIO_DISCIPLINES.map((tab) => {
                const active = activeDiscipline === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveDiscipline(tab)
                      const next =
                        tab === 'All'
                          ? PORTFOLIO_ITEMS[0]
                          : PORTFOLIO_ITEMS.find((p) => p.discipline === tab) ?? PORTFOLIO_ITEMS[0]
                      setActiveWork(next)
                    }}
                    className={`relative min-h-[44px] shrink-0 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.15em] transition-colors duration-200 ${
                      active ? 'font-semibold text-night' : 'text-night/50 hover:text-night'
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-violet transition-transform duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        active ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode((v) => (v === 'curve' ? 'grid' : 'curve'))}
              className="min-h-[44px] shrink-0 whitespace-nowrap border-b border-night/25 pb-0.5 font-mono text-[11px] uppercase tracking-[0.15em] text-night transition-colors hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              {viewMode === 'curve' ? 'Grid View' : 'Curve View'}
            </button>
          </div>
        </div>

        {/* WebGL2 Curved "Smile" Gallery + Glass Rim & Prism Edge Lights */}
        <div data-body-reveal className="mt-6">
          <CurvedWorkGallery
            items={filteredItems}
            viewMode={viewMode}
            reduceMotion={reduceMotion}
            onActiveChange={(_, item) => setActiveWork(item)}
            onSelectItem={(item) => setSelectedWork(item)}
          />
        </div>

        {/* Synchronized Active Case Study Summary Bar */}
        <div
          data-body-reveal
          className="mt-6 grid items-center gap-5 border-t border-night/10 pt-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet tabular-nums">
              {activeWork.index} / {activeWork.client} &middot; {activeWork.year}
            </p>
            <p className="mt-2 max-w-[56ch] text-base leading-[1.6] text-night/80">{activeWork.summary}</p>
            <p className="mt-2.5 font-mono text-xs font-medium text-night tabular-nums">{activeWork.outcome}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:flex-col lg:items-end lg:pr-36">
            <button
              type="button"
              onClick={() => setSelectedWork(activeWork)}
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap border-b border-night/30 pb-1 text-sm font-semibold text-night transition-colors hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              <span>Inspect case study</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                &rarr;
              </span>
            </button>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-night/50">
              Drag, scroll horizontally, or click a card
            </span>
          </div>
        </div>
      </div>

      {/* 2-Column Case Study Drawer (smooth fluid reveal) */}
      {selectedWork && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedWork.title} case study`}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-night/75 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedWork(null)}
        >
          <div
            className="relative max-h-[90svh] w-full max-w-[900px] overflow-y-auto rounded-[24px] border border-night/15 bg-paper p-6 text-night shadow-2xl sm:p-8"
            style={reduceMotion ? undefined : { animation: 'auverta-drawer-in 480ms cubic-bezier(0.32, 0.72, 0, 1) both' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-night/10 pb-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet tabular-nums">
                {selectedWork.index} &middot; {selectedWork.client} &middot; {selectedWork.year}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSelectedWork(null)}
                aria-label="Close case study"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-night/15 bg-white px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-night transition-colors hover:border-night"
              >
                <span>Close</span>
                <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <div className="mt-6 grid items-start gap-7 md:grid-cols-[0.88fr_1.12fr] md:gap-9">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[16px] border border-night/10 bg-lilac">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedWork.image} alt={selectedWork.title} className="h-full w-full object-cover" />
              </div>

              <div className="flex flex-col">
                <h3 className="auverta-headline text-[clamp(30px,4.2vw,52px)] text-night">{selectedWork.title}</h3>

                <p className="mt-4 max-w-[44ch] text-base leading-[1.7] text-night/80">{selectedWork.summary}</p>

                <div className="mt-6 grid gap-4 border-y border-night/10 py-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-night/50">Measured Outcome</p>
                    <p className="mt-1.5 text-sm font-semibold text-night">{selectedWork.outcome}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-night/50">Deliverables</p>
                    <p className="mt-1.5 font-mono text-xs text-night/75">{selectedWork.deliverables.join(' · ')}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <ConnectButton
                    href="#cta"
                    size="md"
                    onClick={(e) => {
                      e.preventDefault()
                      setSelectedWork(null)
                      scrollToTarget('#cta', 1.25, 0)
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedWork(null)}
                    className="min-h-[44px] font-mono text-xs uppercase tracking-[0.16em] text-night/60 transition-colors hover:text-night"
                  >
                    Close [ESC]
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
