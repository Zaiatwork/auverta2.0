// Services, their landing pages (/lp/<slug>) and case studies (/services/<slug>/<case>).
// Only general copy lives here. Every client, result and price is a marked placeholder until the owner supplies it.

export interface CaseStudy {
  slug: string
  title: string
  image: string
  challenge: string
  approach: string[]
}

export interface Offer {
  slug: string
  title: string
  short: string
  /** Headline: lead + accent word in (brackets) + tail */
  headline: [string, string, string]
  intro: string
  image: string
  includes: { title: string; body: string }[]
  faq: { q: string; a: string }[]
  cases: CaseStudy[]
}

export const OFFERS: Offer[] = [
  {
    slug: 'web-design-development',
    title: 'Web design & development',
    short: 'Websites engineered for craft, clarity and speed.',
    headline: ['Websites that', 'feel', 'like you.'],
    intro:
      'We design and build fast, accessible websites that tell your story clearly and are easy for your team to update.',
    image: '/images/super-power/web.webp',
    includes: [
      { title: 'Site strategy', body: 'Sitemap, page goals and the content each page needs before any pixels.' },
      { title: 'Design system', body: 'Type, colour and components so every page looks like the same brand.' },
      { title: 'Development', body: 'A modern, fast build with clean code and a CMS your team can use.' },
      { title: 'Launch & care', body: 'Analytics, SEO basics, redirects and a calm launch day.' },
    ],
    faq: [
      { q: 'Which platforms do you build on?', a: 'We pick what fits the project and your team. We will recommend a stack after the first call.' },
      { q: 'Can you redesign an existing site?', a: 'Yes. We start from what works today and keep what your visitors already rely on.' },
      { q: 'Do you write the content?', a: 'We can shape structure and headlines with you, or work from your copy.' },
    ],
    cases: [
      { slug: 'web-case-01', title: 'Marketing site rebuild', image: '/images/sheet/09.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: discovery and site audit.', 'Placeholder step: new design system.', 'Placeholder step: build and launch.'] },
      { slug: 'web-case-02', title: 'Product launch site', image: '/images/sheet/15.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: launch narrative.', 'Placeholder step: page design.', 'Placeholder step: development.'] },
      { slug: 'web-case-03', title: 'Portfolio platform', image: '/images/workflow/framer-card.jpg', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: content model.', 'Placeholder step: templates.', 'Placeholder step: CMS handover.'] },
    ],
  },
  {
    slug: 'branding-identity',
    title: 'Branding & identity',
    short: 'Identity, systems and visual direction built to stand apart.',
    headline: ['A brand people', 'remember', 'first.'],
    intro:
      'We find what makes you different, then turn it into a name-to-logo identity system your team can use everywhere.',
    image: '/images/super-power/creative.webp',
    includes: [
      { title: 'Brand strategy', body: 'Positioning, audience and the one idea your brand stands for.' },
      { title: 'Visual identity', body: 'Logo, colour, type and imagery direction.' },
      { title: 'Brand voice', body: 'How you sound, with examples your team can copy.' },
      { title: 'Guidelines', body: 'A practical brand book and ready-to-use templates.' },
    ],
    faq: [
      { q: 'Do you rename companies?', a: 'We can include naming in the strategy phase when it is needed.' },
      { q: 'Can you refresh instead of rebrand?', a: 'Yes. Many brands need an evolution, not a restart.' },
      { q: 'What do we get at the end?', a: 'Source files, guidelines and templates you own.' },
    ],
    cases: [
      { slug: 'brand-case-01', title: 'Studio rebrand', image: '/images/sheet/05.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: brand workshop.', 'Placeholder step: identity concepts.', 'Placeholder step: rollout.'] },
      { slug: 'brand-case-02', title: 'Founder-led identity', image: '/images/sheet/08.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: positioning.', 'Placeholder step: logo system.', 'Placeholder step: guidelines.'] },
      { slug: 'brand-case-03', title: 'Product brand system', image: '/images/sheet/01.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: audit.', 'Placeholder step: visual language.', 'Placeholder step: templates.'] },
    ],
  },
  {
    slug: 'ai-content',
    title: 'AI content',
    short: 'Editorial campaign imagery and motion at studio taste.',
    headline: ['Content made', 'faster', ', still on brand.'],
    intro:
      'We combine art direction with AI tools to produce campaign images and motion that look like your brand, not like a prompt.',
    image: '/images/super-power/ai-content.webp',
    includes: [
      { title: 'Art direction', body: 'A clear visual brief before anything is generated.' },
      { title: 'Image production', body: 'Campaign and product visuals, retouched by hand.' },
      { title: 'Motion', body: 'Short loops and social cuts from the same visual world.' },
      { title: 'Asset library', body: 'Organised, named files ready for every channel.' },
    ],
    faq: [
      { q: 'Who owns the content?', a: 'You do. We also document which tools were used.' },
      { q: 'Can you match our existing style?', a: 'Yes. We start from your brand guidelines and past work.' },
      { q: 'Is a human involved?', a: 'Always. Every asset is directed, selected and finished by our team.' },
    ],
    cases: [
      { slug: 'ai-case-01', title: 'Seasonal campaign visuals', image: '/images/sheet/14.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: moodboard.', 'Placeholder step: generation and selection.', 'Placeholder step: retouch.'] },
      { slug: 'ai-case-02', title: 'Product imagery set', image: '/images/sheet/16.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: shot list.', 'Placeholder step: production.', 'Placeholder step: delivery.'] },
      { slug: 'ai-case-03', title: 'Social motion loops', image: '/images/sheet/12.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: concept.', 'Placeholder step: motion.', 'Placeholder step: cut-downs.'] },
    ],
  },
  {
    slug: 'digital-marketing',
    title: 'Digital marketing',
    short: 'Paid, social and launch systems focused on momentum.',
    headline: ['Marketing that', 'moves', 'people.'],
    intro:
      'We plan and run campaigns across paid and social channels, with creative that is made for each platform and reporting you can read.',
    image: '/images/super-power/digital-marketing.webp',
    includes: [
      { title: 'Channel plan', body: 'Where your audience is and what to say there.' },
      { title: 'Campaign creative', body: 'Ads and posts built for each platform.' },
      { title: 'Launch support', body: 'A clear plan for the weeks around a launch.' },
      { title: 'Reporting', body: 'Plain-language reports with next steps.' },
    ],
    faq: [
      { q: 'Do you manage ad spend?', a: 'We can run campaigns in your accounts or support your in-house team.' },
      { q: 'Which channels do you cover?', a: 'We will recommend channels after looking at your audience and goals.' },
      { q: 'How do you report?', a: 'With a short regular report focused on what to do next.' },
    ],
    cases: [
      { slug: 'marketing-case-01', title: 'Launch campaign', image: '/images/sheet/06.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: audience research.', 'Placeholder step: creative.', 'Placeholder step: launch.'] },
      { slug: 'marketing-case-02', title: 'Social relaunch', image: '/images/sheet/11.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: content pillars.', 'Placeholder step: posting system.', 'Placeholder step: review.'] },
      { slug: 'marketing-case-03', title: 'Paid acquisition setup', image: '/images/sheet/07.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: tracking.', 'Placeholder step: ad sets.', 'Placeholder step: optimisation.'] },
    ],
  },
  {
    slug: 'seo',
    title: 'SEO / AEO / GEO',
    short: 'Technical structure and organic authority that compound.',
    headline: ['Be the answer people', 'find', '.'],
    intro:
      'We make your site easy to find in search engines and AI answers, with technical fixes, structured content and a steady publishing plan.',
    image: '/images/super-power/seo.webp',
    includes: [
      { title: 'Technical audit', body: 'Speed, indexing, structure and fixes in priority order.' },
      { title: 'Content plan', body: 'Topics your audience searches for, mapped to pages.' },
      { title: 'AI answer readiness', body: 'Structured data and clear answers AI assistants can quote.' },
      { title: 'Ongoing reporting', body: 'Rankings and traffic trends, explained.' },
    ],
    faq: [
      { q: 'What are AEO and GEO?', a: 'Answer and generative engine optimisation: making your content easy for AI assistants to understand and cite.' },
      { q: 'How soon will we see results?', a: 'SEO builds over time. We will set realistic expectations after the audit.' },
      { q: 'Do you write the articles?', a: 'We can plan, brief and write, or support your writers.' },
    ],
    cases: [
      { slug: 'seo-case-01', title: 'Technical SEO cleanup', image: '/images/sheet/10.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: audit.', 'Placeholder step: fixes.', 'Placeholder step: monitoring.'] },
      { slug: 'seo-case-02', title: 'Content hub', image: '/images/workflow/notion-card.jpg', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: keyword map.', 'Placeholder step: hub structure.', 'Placeholder step: publishing.'] },
      { slug: 'seo-case-03', title: 'AI answer visibility', image: '/images/sheet/13.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: question research.', 'Placeholder step: structured answers.', 'Placeholder step: tracking.'] },
    ],
  },
]

export const getOffer = (slug: string) => OFFERS.find((o) => o.slug === slug)

export const getCase = (service: string, slug: string) => {
  const offer = getOffer(service)
  const index = offer?.cases.findIndex((c) => c.slug === slug) ?? -1
  if (!offer || index < 0) return undefined
  return { offer, cs: offer.cases[index], next: offer.cases[(index + 1) % offer.cases.length] }
}

export const lpHref = (slug: string) => `/lp/${slug}`
export const serviceHref = (slug: string) => `/services/${slug}`
export const caseHref = (service: string, slug: string) => `/services/${service}/${slug}`
