'use client'

import Preloader from '@/src/components/sections/Preloader'
import Header from '@/src/components/sections/Header'
import HeroSection from '@/src/components/sections/HeroSection'
import AboutSection from '@/src/components/sections/AboutSection'
import PowersJourney from '@/src/components/powers/PowersJourney'
import PortfolioSection from '@/src/components/sections/PortfolioSection'
import FlowTunnelSection from '@/src/components/sections/FlowTunnelSection'
import FaqSection from '@/src/components/sections/FaqSection'
import CtaSection from '@/src/components/sections/CtaSection'
import FooterSection from '@/src/components/sections/FooterSection'
import CallAuvaTour from '@/src/components/ui/CallAuvaTour'

export default function HomePage() {
  return (
    <>
      <Preloader />
      <Header />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <PowersJourney />
        <PortfolioSection />
        <FlowTunnelSection />
        <FaqSection />
        <CtaSection home />
      </main>
      <FooterSection />
      <CallAuvaTour />
    </>
  )
}
