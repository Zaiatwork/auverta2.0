export type AuvaMood = 'happy' | 'excited' | 'surprised' | 'thinking' | 'sleepy'

export type TourSectionId = 'hero' | 'powers' | 'flow' | 'faq' | 'cta'

export interface AuvaTourStep {
  section: TourSectionId
  step: number
  target: string
  selector: string
  line: string
  mood: AuvaMood
  focusEvent?: string
}

export const AUVA_TOUR_SCRIPT: AuvaTourStep[] = [
  {
    section: 'hero',
    step: 1,
    target: 'headline',
    selector: '[data-tour-target="hero-headline"]',
    line: "Hi, I'm Auva. This is Auverta — brand, web and growth under one roof.",
    mood: 'happy',
  },
  {
    section: 'hero',
    step: 2,
    target: 'actions',
    selector: '[data-tour-target="hero-actions"]',
    line: 'Press Call Auva anywhere and I will walk you through that section.',
    mood: 'excited',
  },
  {
    section: 'powers',
    step: 1,
    target: 'portal',
    selector: '[data-tour-target="powers-portal"]',
    line: 'Scroll to fly through our contact stream straight into our five core capabilities.',
    mood: 'excited',
  },
  {
    section: 'flow',
    step: 1,
    target: 'title',
    selector: '[data-tour-target="flow-stage"]',
    line: 'Our Flow spins from Discovery and Strategy into Build, Launch and Grow.',
    mood: 'excited',
  },
  {
    section: 'flow',
    step: 2,
    target: 'progress',
    selector: '[data-tour-target="flow-stage"]',
    line: 'Scroll through the 3D cylinder to inspect each stage up close.',
    mood: 'happy',
  },
  {
    section: 'faq',
    step: 1,
    target: 'title',
    selector: '[data-tour-target="faq-title"]',
    line: 'Good questions live here.',
    mood: 'thinking',
  },
  {
    section: 'faq',
    step: 2,
    target: 'first row',
    selector: '[data-tour-target="faq-first-row"]',
    line: 'Open any row. Still unsure? Say hello right below.',
    mood: 'happy',
  },
  {
    section: 'cta',
    step: 1,
    target: 'button',
    selector: '[data-tour-target="cta-button"]',
    line: "Press Let's Connect and tell us what you're dreaming about.",
    mood: 'happy',
  },
]

export const TOUR_SECTION_SELECTORS: Record<TourSectionId, string> = {
  hero: '#hero',
  powers: '#super-powers',
  flow: '#flow',
  faq: '#faq',
  cta: '#cta',
}

export function getStepsForSection(section: TourSectionId): AuvaTourStep[] {
  return AUVA_TOUR_SCRIPT.filter((s) => s.section === section)
}
