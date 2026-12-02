import type { ReactNode } from 'react'

// One headline line split into letters for the opening reveal (SuperPowers fades them in left to right, group by
// group: data-rv). Extra nodes (like the bracket marquee) can be passed as `parts` and reveal as one "letter".
export default function RevealLine({ group, text, parts }: { group: string; text?: string; parts?: ReactNode[] }) {
  const items = parts ?? [...(text ?? '')]
  return (
    <span aria-hidden className="block whitespace-nowrap">
      {items.map((c, i) => <span key={i} data-rv={group} className="inline-block whitespace-pre">{c}</span>)}
    </span>
  )
}
