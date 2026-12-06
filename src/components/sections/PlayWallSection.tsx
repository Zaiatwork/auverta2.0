'use client'

import { useRef, useState } from 'react'
import Tile, { type StudioLens } from '@/src/components/cards/Tile'
import { WordReveal } from '@/src/components/ui/WordReveal'
import { useWordReveal } from '@/src/hooks/useWordReveal'
import { usePlayWallMotion } from '@/src/hooks/useCardMotion'

const TILES = [
  {
    variant: 'brand' as const,
    indexLabel: '01',
    eyebrow: 'Brand Exploration',
    caption: 'A bold point of view',
    imageUrl: '/images/super-power/creative.webp',
  },
  {
    variant: 'character' as const,
    indexLabel: '02',
    eyebrow: 'Character Study',
    caption: 'A little personality goes a long way',
    imageUrl: '/images/articles/art-02.jpg',
  },
  {
    variant: 'type' as const,
    indexLabel: '03',
    eyebrow: 'Type Play',
    caption: 'Made to be noticed',
    imageUrl: '/images/super-power/ai-content.webp',
  },
]

const LENSES: { id: StudioLens; label: string }[] = [
  { id: 'clean', label: 'Off' },
  { id: 'prism', label: 'Prism' },
  { id: 'film', label: 'Film' },
  { id: 'bend', label: 'Bend' },
]

export default function PlayWallSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [lens, setLens] = useState<StudioLens>('clean')
  const [amount, setAmount] = useState<number>(55)

  useWordReveal(sectionRef)
  usePlayWallMotion(sectionRef, gridRef)

  const handleSelectLens = (nextLens: StudioLens) => {
    setLens(nextLens)
    if (nextLens !== 'clean' && amount === 0) {
      setAmount(55)
    }
  }

  return (
    <section
      id="play-wall"
      ref={sectionRef}
      className="bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(80px,12vw,150px)] text-night"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div data-auva-keepout data-tour-target="play-title" className="max-w-[700px]">
            <WordReveal
              as="h2"
              ariaLabel="Serious about playing different."
              className="text-[clamp(44px,6vw,88px)] text-night"
              lines={[
                { segments: [{ text: 'Serious about' }] },
                { segments: [{ text: '(playing) different.', className: 'text-violet' }] },
              ]}
            />
          </div>

          <div
            data-body-reveal
            data-auva-keepout
            className="flex flex-col items-start gap-3 md:items-end"
          >
            <p className="max-w-[32ch] text-base leading-[1.6] text-night/75 md:text-right">
              A peek into our creative sandbox. Try a live studio lens across the wall:
            </p>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-night/10 bg-[#f3f2f6] p-1.5 backdrop-blur-md">
              <div role="group" aria-label="Studio lens mode" className="flex items-center gap-1">
                {LENSES.map((item) => {
                  const isActive = lens === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectLens(item.id)}
                      aria-pressed={isActive}
                      className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-night text-white'
                          : 'text-night/70 hover:text-night'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2.5 border-l border-night/12 pl-3 pr-2">
                <label
                  htmlFor="play-wall-amount"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-night/60"
                >
                  Amount
                </label>
                <input
                  id="play-wall-amount"
                  type="range"
                  min={0}
                  max={100}
                  value={lens === 'clean' ? 0 : amount}
                  disabled={lens === 'clean'}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="h-1.5 w-20 cursor-pointer accent-violet disabled:cursor-not-allowed disabled:opacity-40"
                />
                <span className="w-8 text-right font-mono text-[11px] font-medium text-night tabular-nums">
                  {lens === 'clean' ? 0 : amount}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={gridRef}
          className="relative mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8"
        >
          {TILES.map((tile, idx) => (
            <Tile key={tile.eyebrow} index={idx} lens={lens} amount={amount} {...tile} />
          ))}
        </div>

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-night/10 pt-6">
          <p data-body-reveal className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/55">
            Studio experiments &amp; concepts &middot; Not client case studies
          </p>
        </div>
      </div>
    </section>
  )
}
