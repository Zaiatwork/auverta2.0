import type { ReactNode } from 'react'

// One heading pattern for every content section: small label, then the display title.
// Premotio spec: one headline scale for every section head (56 / 80 / 100px, normal tracking) and 15px/500 muted
// labels in sentence case. Headings use font-headline (Antonio caps) at leading-headline-display.
export const EYEBROW_CLASS = 'text-nav font-medium text-night/60'

export default function SectionHeading({ eyebrow, title, className = '', titleClassName = '' }: {
  eyebrow: string; title: ReactNode; size?: 'h1' | 'h2'; className?: string; titleClassName?: string
}) {
  return (
    <div className={className}>
      <p className={EYEBROW_CLASS}>{eyebrow}</p>
      <h2 className={`mt-s2 font-headline text-headline leading-headline-display uppercase ${titleClassName}`}>{title}</h2>
    </div>
  )
}
