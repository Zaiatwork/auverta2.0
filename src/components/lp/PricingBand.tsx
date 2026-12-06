import { ConnectButton } from '@/src/components/ui/ConnectButton'
import { Headline } from './Headline'
import { ParallaxImage } from './ParallaxImage'
import { Placeholder } from './Placeholder'
import { RevealSection } from './RevealSection'

// Pricing band (Juice LP layout): copy left, image right, heavy rule underneath. Price is a placeholder until supplied.
export function PricingBand({ image, alt }: { image: string; alt: string }) {
  return (
    <RevealSection id="pricing" className="border-b-2 border-night bg-paper px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)] text-night">
      <div className="mx-auto grid max-w-[1068px] items-center gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Headline parts={['Pricing that', 'grows', 'with you.']} className="max-w-[12ch] text-[clamp(38px,5vw,64px)]" />
          <div data-body-reveal className="mt-5 inline-flex items-baseline gap-3 rounded-2xl border border-night/14 bg-lilac/60 px-4 py-2.5">
            <span className="text-sm text-night/70">from</span>
            <span className="font-display text-3xl font-extrabold tracking-[-0.03em] text-violet">$&mdash;</span>
            <Placeholder>Price</Placeholder>
          </div>
          <p data-body-reveal className="mt-5 max-w-[46ch] text-base leading-[1.6] text-night/75">
            Every project is scoped to your goals. Tell us what you need and we&apos;ll send a clear quote.
          </p>
          <div data-body-reveal className="mt-7">
            <ConnectButton href="#contact">Get a quote</ConnectButton>
          </div>
        </div>
        <ParallaxImage src={image} alt={alt} className="aspect-[4/5] rounded-[25px] border border-night/10 auverta-card-shadow" />
      </div>
    </RevealSection>
  )
}
