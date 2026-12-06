import { RevealSection } from './RevealSection'
import { SectionHead } from './SectionHead'

// Same five steps as the home "Our (Flow)" section, as Juice's colour-blocked card chain mapped to site tokens.
const STEPS = [
  { title: 'Discovery', body: 'A deep dive into your brand, goals and audience to find the strategy behind the work.', tone: 'bg-lilac text-night' },
  { title: 'Strategy', body: 'Insights become a creative direction and a plan that sets up the build.', tone: 'bg-violet text-white' },
  { title: 'Build', body: 'Design and production, made with care and built to grow.', tone: 'bg-lime text-night' },
  { title: 'Launch', body: 'Testing, polish and a calm launch with everything in place.', tone: 'bg-blush text-night' },
  { title: 'Grow', body: 'Support, updates and tracking to keep things moving forward.', tone: 'bg-night text-white' },
]

export function ProcessChain() {
  return (
    <RevealSection id="process" className="bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night">
      <div className="mx-auto max-w-[1240px]">
        <SectionHead
          chip="Our process"
          chipClass="bg-pink text-night"
          parts={['Our', 'process', '']}
          subtitle="Five steps from first question to steady growth."
        />
        <ol className="grid gap-5 md:grid-cols-5 md:gap-6">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              data-body-reveal
              className={`flex flex-col items-center rounded-[35px] px-6 py-8 text-center md:min-h-[340px] ${step.tone}`}
            >
              <span className="font-mono text-[11px] tracking-[0.16em] opacity-80">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-8 font-display text-[clamp(24px,2.2vw,31px)] font-extrabold tracking-[-0.04em]">{step.title}</h3>
              <p className="mt-4 text-[15px] leading-[1.6] opacity-85">{step.body}</p>
            </li>
          ))}
        </ol>
        <svg
          data-body-reveal
          viewBox="0 0 1160 64"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="mt-[-12px] hidden h-16 w-full overflow-visible md:block"
        >
          {[110, 350, 590, 830].map((x) => (
            <path
              key={x}
              d={`M ${x} 8 Q ${x + 110} 58 ${x + 220} 14 M ${x + 212} 12 L ${x + 220} 14 L ${x + 216} 23`}
              fill="none"
              stroke="var(--night)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
    </RevealSection>
  )
}
