import React from 'react'

const PHRASES = ['A LITTLE UNEXPECTED', 'GOOD STRATEGY', 'GREAT DESIGN']

function MarqueeItems() {
  return (
    <div className="flex shrink-0 items-center">
      {PHRASES.map((phrase, i) => (
        <React.Fragment key={i}>
          <span className="px-6 font-display text-[clamp(28px,4vw,52px)] font-extrabold uppercase tracking-[-0.04em] text-white">
            {phrase}
          </span>
          <span
            aria-hidden="true"
            className="font-display text-[clamp(28px,4vw,52px)] font-extrabold leading-none text-lime"
          >
            *
          </span>
        </React.Fragment>
      ))}
    </div>
  )
}

export default function MarqueeSection() {
  return (
    <div
      data-surface="dark"
      aria-label="Auverta principles"
      className="auverta-marquee-wrap overflow-hidden bg-night py-7 text-white select-none"
    >
      <div className="auverta-marquee-track items-center">
        <MarqueeItems />
        <MarqueeItems />
        <MarqueeItems />
        <MarqueeItems />
      </div>
    </div>
  )
}
