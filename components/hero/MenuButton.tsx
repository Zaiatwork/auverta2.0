'use client'
// Below 1280px the links fold into premotio's 40 x 40 glass menu button (two 16 x 2 bars that turn into an X)
// and a glass panel under the nav bar.
import Link from 'next/link'
import { useState } from 'react'

export default function MenuButton({ links }: { links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false)
  const bar = 'block h-[2px] w-bar-w rounded-pill bg-night transition-transform duration-(--duration-bars) ease-out-expo motion-reduce:transition-none'
  return (
    <div className="xl:hidden">
      <button type="button" aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((o) => !o)}
        className="flex size-btn-h flex-col items-center justify-center gap-bar-gap rounded-pill border border-hairline bg-glass backdrop-blur-glass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night">
        <span className={`${bar} ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
        <span className={`${bar} ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
      </button>
      <nav id="site-menu" aria-label="Main" hidden={!open}
        className="absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-panel border border-hairline bg-glass p-s1 backdrop-blur-glass">
        {links.map((l) => (
          <Link key={l.label} href={l.href} onClick={() => setOpen(false)}
            className="flex min-h-11 items-center rounded-pill px-s2 text-nav font-medium text-night hover:bg-glass">
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
