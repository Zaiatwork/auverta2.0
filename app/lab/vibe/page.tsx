import Preloader from '@/src/components/sections/Preloader'
import Header from '@/src/components/sections/Header'
import HeroSection from '@/src/components/sections/HeroSection'
import PowersJourney from '@/src/components/powers/PowersJourney'
import PortfolioSection from '@/src/components/sections/PortfolioSection'
import FlowTunnelSection from '@/src/components/sections/FlowTunnelSection'
import FaqSection from '@/src/components/sections/FaqSection'
import CtaSection from '@/src/components/sections/CtaSection'
import FooterSection from '@/src/components/sections/FooterSection'
import CallAuvaTour from '@/src/components/ui/CallAuvaTour'
import LabAbout from '@/src/components/lab/vibe/LabAbout'
import VibeSticker from '@/src/components/lab/vibe/VibeSticker'
import { VIBE_STICKERS } from '@/content/vibe'

export const metadata = {
  title: 'Home, livelier (lab)',
  robots: { index: false }, // approve-or-discard experiment, the real home page is untouched
}

// Same sections and order as app/page.tsx. Changes: tagged About statement, stickers,
// and the `vibe` scope (globals.css) for outlined eyebrow tags and press-down pink buttons.
export default function VibeHomePage() {
  return (
    <div className="vibe">
      <Preloader />
      <Header />
      <main id="main">
        <HeroSection />
        <div className="relative">
          <LabAbout />
          <VibeSticker text={VIBE_STICKERS.about[0]} tone="pink" rotate={-8} className="bottom-[16%] left-[8%]" />
          <VibeSticker text={VIBE_STICKERS.about[1]} tone="violet" rotate={7} round className="bottom-[6%] left-[30%]" />
        </div>
        <PowersJourney />
        <PortfolioSection />
        <FlowTunnelSection />
        <div className="relative">
          <FaqSection />
          <VibeSticker text={VIBE_STICKERS.faq[0]} tone="lime" rotate={-6} className="top-[52%] left-[9%]" />
        </div>
        <div className="relative">
          <CtaSection home />
          <VibeSticker text={VIBE_STICKERS.cta[0]} tone="violet" rotate={10} round className="top-[6%] right-[8%]" />
        </div>
      </main>
      <FooterSection />
      <CallAuvaTour />
    </div>
  )
}
