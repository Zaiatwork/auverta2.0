import type { Faq } from '@/types/content'

// Home page FAQ (src/components/sections/FaqSection.tsx). draft: shown with a visible placeholder flag
// until the owner approves the answer. No timelines or response times until they are confirmed.
export const HOME_FAQ: (Faq & { draft?: boolean })[] = [
  {
    q: 'What does Auverta do?',
    a: 'We bring brand strategy, visual identity, websites and creative marketing together. One connected team, from the first big question to the final little detail.',
  },
  {
    q: 'Who do you work with?',
    a: 'Ambitious startups, growing small businesses and established brands ready for a sharper point of view: founders and teams who care about craft and momentum.',
    draft: true,
  },
  {
    q: 'How long does a project take?',
    a: 'It depends on the scope. We agree a timeline with you before work starts.',
    draft: true,
  },
  {
    q: 'Can we start with just one thing?',
    a: 'Yes. Start with brand, web, or growth alone. Everything we build is modular, so it connects cleanly whenever you are ready for the next piece.',
    draft: true,
  },
  {
    q: 'How do we get started?',
    a: 'Drop us a note with what you are building and where you want to take it. We reply with clear next steps, no drawn-out pitch theatre.',
    draft: true,
  },
]

// Legacy list used by the old components/ tree only.

export const FAQS: Faq[] = [
  { q: 'What core services does Auverta offer?',
    a: 'Full-service digital solutions: custom web development and UI/UX design, AI content generation (photorealistic visuals and video), graphic design, video editing, social media management, and data-driven digital marketing.' },
  { q: 'How does Auverta use AI in content production?',
    a: 'We combine generative AI workflows with human creative direction to produce studio-quality images, product renders, and video ad variations faster and at a much lower cost than traditional shoots.' },
  { q: 'What is the typical timeline for delivery?',
    a: 'Creative assets, video edits, and social media batches take 3–5 business days. Custom web design and complete brand projects take 2–4 weeks.' },
  { q: 'Do you offer custom pricing and packages?',
    a: 'Yes. We build custom retainers and project proposals around your goals, deliverables, and growth targets.' },
  { q: 'How do we track progress and performance?',
    a: 'You get a direct line to our team, regular review calls, and transparent reporting dashboards for campaign ROI and asset status.' },
  { q: 'How do we get started?',
    a: "Get in touch or book a strategy call. We'll discuss your goals, run a quick digital audit, and send a custom project blueprint and quote within 24–48 hours." },
]
