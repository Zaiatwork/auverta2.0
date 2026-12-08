import type { Faq } from '@/types/content'

// FAQ heading: first line per page, then "We’ve got (answers)." on every page.
// Super Power pages set their first line and questions in content/offers.ts (`faqTitle`, `faq`).
export const HOME_FAQ_TITLE = 'Questions?'
export const FAQ_ACCENT_LINE = ['We’ve got', '(answers).'] as const

// Home page FAQ (src/components/sections/FaqSection.tsx). Owner copy from "Auverta Website Copy", section 7.
// draft: shows a visible placeholder flag until the owner approves the answer.
export const HOME_FAQ: (Faq & { draft?: boolean })[] = [
  {
    q: 'So… what does Auverta actually do?',
    a: 'We help businesses look great and get noticed. That means creating your brand (your look and personality), building your website, making eye-catching pictures and videos, getting you in front of the right people, and helping you show up on Google. One friendly team, all under one roof.',
  },
  {
    q: 'Who do you work with?',
    a: 'Ambitious businesses of all shapes and sizes: new startups, growing brands, and family businesses with big plans. If you’re ready to stand out, you’re our kind of people.',
  },
  {
    q: 'How long does a project take?',
    a: 'It depends on what we’re making. Giving a logo a glow-up is quicker than building a whole website. After our first chat, we’ll give you a clear timeline so there are no surprises.',
  },
  {
    q: 'Can I start with just one service?',
    a: 'Absolutely. Plenty of people start with one Super Power and add more later. Start small, go big whenever you’re ready.',
  },
  {
    q: 'How do I get started?',
    a: 'Easy. Hit “Let’s Connect”, tell us a bit about your idea, and we’ll write back to set up a friendly first chat. No pressure, no jargon.',
  },
  {
    q: 'How much does it cost?',
    a: 'Every project is different, so we don’t do one-size-fits-all price tags. Tell us what you’re dreaming up and we’ll send you a clear quote.',
  },
  {
    q: 'What do I need to bring to the first chat?',
    a: 'Just yourself and your ideas. Messy notes, screenshots, “I like this” links, all welcome. We’ll help you sort the rest.',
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
