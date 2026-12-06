import { Headline } from './Headline'

// Centered chip + headline + subtitle, as in the Juice LP section heads.
export function SectionHead({
  chip,
  parts,
  subtitle,
  chipClass = 'bg-violet text-white',
}: {
  chip: string
  parts: [string, string, string]
  subtitle?: string
  chipClass?: string
}) {
  return (
    <div className="mb-10 flex flex-col items-center text-center">
      <span data-body-reveal className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] ${chipClass}`}>
        {chip}
      </span>
      <Headline parts={parts} className="mt-4 text-[clamp(38px,5vw,64px)] text-night" />
      {subtitle && (
        <p data-body-reveal className="mt-4 max-w-[46ch] text-base leading-[1.6] text-night/75 md:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  )
}
