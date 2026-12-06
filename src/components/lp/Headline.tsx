import { WordReveal } from '@/src/components/ui/WordReveal'

// "Lead (accent) tail." in the site's headline style. Leading punctuation in the tail sticks to the accent word.
export function Headline({
  as = 'h2',
  parts,
  className = '',
  accentClass = 'text-violet',
  underline = false,
}: {
  as?: 'h1' | 'h2' | 'h3'
  parts: [string, string, string]
  className?: string
  accentClass?: string
  underline?: boolean
}) {
  const [lead, accent, tail] = parts
  const punct = tail.match(/^[.,!?]+/)?.[0] ?? ''
  const rest = tail.slice(punct.length).trim()
  const label = `${lead} ${accent}${punct}${rest ? ` ${rest}` : ''}`
  const segments = [
    { text: lead },
    {
      text: `(${accent})${punct}`,
      className: accentClass,
      underline: underline ? (
        <svg
          viewBox="0 0 420 26"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.18em] w-full overflow-visible"
        >
          <path d="M4 17 C92 6, 224 4, 414 14" stroke="#baff00" strokeWidth="10" strokeLinecap="round" />
        </svg>
      ) : undefined,
    },
    ...(rest ? [{ text: rest }] : []),
  ]
  return <WordReveal as={as} ariaLabel={label} className={className} lines={[{ segments }]} />
}
