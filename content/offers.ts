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
  /** Super Power page extras (owner copy docs). Each falls back to the fields above when missing. */
  label?: string
  ticker?: string[]
  pill?: string
  flow?: { meta: string; line: string }[]
  /** First line of the FAQ heading on this Super Power page. */
  faqTitle?: string
  metaTitle?: string
  metaDescription?: string
}

// Same Flow tags on every Super Power page; only the one-liners differ.
const flow = (lines: string[]) =>
  ['Get nosy', 'Plot the plan', 'Make it shine', 'Go live', 'Keep growing'].map((meta, i) => ({ meta, line: lines[i] }))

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
    short: 'Your look, your voice, your personality. Built to stand out.',
    headline: ['A brand people', 'remember', 'first.'],
    intro:
      'We find what makes you different, then build your look and voice, and make the designs and videos that show it off.',
    image: '/images/super-power/creative.webp',
    label: 'Branding',
    pill: 'Branding',
    ticker: ['The big idea', 'Logo', 'Brand voice', 'Graphic design', 'Video editing', 'Brand book'],
    includes: [
      { title: 'The big idea', body: 'Before we draw a single logo, we find out what makes you you. Who you’re talking to, what you stand for, and the one idea that sets you apart from everyone else. Everything we make grows from this.' },
      { title: 'The look', body: 'Your logo, colours, fonts and the style of your pictures, all chosen to feel like you. Studio rebrands, founder-led brands, product brands: we build a look that’s easy to spot and hard to forget, so people know it’s you.' },
      { title: 'The voice', body: 'How you sound matters as much as how you look. We find your voice, whether that’s warm, cheeky or sharp, and give you real examples your team can copy, so every post, email and page sounds like you.' },
      { title: 'The rulebook', body: 'We wrap it all up in a friendly brand book and ready-to-use templates. Your team gets clear answers on what goes where, so staying on brand is easy, even when we’re not in the room.' },
      { title: 'The designs', body: 'Posts, posters, flyers, brochures, packaging and more. Everything you put in front of people, designed to look like you, in every size and shape you need. Sharp, bold and always on brand, from a single post to a whole campaign.' },
      { title: 'The videos', body: 'Reels, ads, promos, YouTube videos and more. We turn raw footage into something people actually watch to the end, with the right pace, music and captions, and your brand’s look all the way through.' },
    ],
    flow: flow([
      'We dig into your story, your customers and your competition to find what’s special.',
      'We turn what we found into one clear idea and a plan for how your brand will show up.',
      'We design your logo, colours, fonts and voice, then the graphics and videos, and show you as we go.',
      'We hand over your brand book and templates, and help you roll it out with a smile.',
      'We help your brand stay fresh and consistent as you grow.',
    ]),
    faqTitle: 'Brand questions?',
    faq: [
      { q: 'How long does it take to create a brand?', a: 'It depends on how much we’re making. A fresh logo and colours is quicker than a full brand with voice and a rulebook. After our first chat, we’ll give you a clear timeline so there are no surprises.' },
      { q: 'Is it just a logo, or more?', a: 'More! A logo is just one piece. We also work out your big idea, your colours and fonts, and how you sound, then make the graphics and videos that show it off, so everything feels like one brand.' },
      { q: 'What will I get at the end?', a: 'A brand you can actually use: your logo, colours, fonts, voice, and a friendly brand book with ready-to-use templates. Your team will know exactly what goes where.' },
      { q: 'Can you refresh a brand I already have?', a: 'Yes. We keep what’s working, fix what isn’t, and give it a fresh new energy. No need to start from zero unless you want to.' },
      { q: 'Do I need a website before we start?', a: 'Nope. Many people start with their brand and add the website later. And if you want both, we’re happy to do the full package.' },
      { q: 'Will you help us use the brand after it’s done?', a: 'Of course. We hand over everything your team needs, and we’re around for questions as you start rolling it out.' },
      { q: 'Can I hire you for just designs or videos, without a whole new brand?', a: 'Yes. Need a set of posts, a brochure, a reel or a promo video? We can do just that. And if you want your look sorted first, we’ll happily do both.' },
    ],
    metaTitle: 'A brand people remember first',
    metaDescription:
      'Auverta finds what makes you different, then builds your look and voice, plus the graphic designs and videos that show it off. Branding made simple and memorable.',
    cases: [
      { slug: 'brand-case-01', title: 'A studio, reborn', image: '/images/sheet/05.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: brand workshop.', 'Placeholder step: identity concepts.', 'Placeholder step: rollout.'] },
      { slug: 'brand-case-02', title: 'A founder’s own brand', image: '/images/sheet/08.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: positioning.', 'Placeholder step: logo system.', 'Placeholder step: guidelines.'] },
      { slug: 'brand-case-03', title: 'A product, branded', image: '/images/sheet/01.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: audit.', 'Placeholder step: visual language.', 'Placeholder step: templates.'] },
    ],
  },
  {
    slug: 'ai-content',
    title: 'AI content',
    short: 'Pictures and motion made fast, with a human eye on every one.',
    headline: ['Content made', 'faster', ', still on brand.'],
    intro:
      'We mix a creative eye with clever AI tools to make ad films, images and videos that look like you, not like a robot made them.',
    image: '/images/super-power/ai-content.webp',
    ticker: ['AI DVCs (ad films)', 'AI images', 'Motion loops', 'Asset library'],
    includes: [
      { title: 'The plan', body: 'Before anything is made, we agree what it should look and feel like. A clear visual plan keeps every picture on brand, so you never end up with something that looks like a stranger made it.' },
      { title: 'The pictures', body: 'AI image generation for campaigns, products and seasonal launches, finished by hand. We fix the details, tidy the edges and polish every one, so they look real, ready to use and never like a shortcut.' },
      { title: 'The motion', body: 'AI DVCs (ad films), snappy social cuts and looping videos, all made from the same look as your pictures. Your content moves, but it still feels like one brand, from the first frame to the last.' },
      { title: 'The library', body: 'Everything we make goes into one tidy, clearly named collection, ready for every channel. No digging through messy folders. Just grab what you need and post.' },
    ],
    flow: flow([
      'We learn your brand, your audience and what content you need most.',
      'We plan the look, the formats and where each piece will live.',
      'We create the pictures and videos, then polish each one by hand.',
      'We hand over everything sized and named, ready to post.',
      'We make more of what works and keep your library fresh.',
    ]),
    faqTitle: 'Content questions?',
    faq: [
      { q: 'How long does it take to make content?', a: 'It depends on how much you need. A handful of images is quicker than a full season of pictures and videos. After our first chat, we’ll give you a clear timeline so there are no surprises.' },
      { q: 'Will it look like everyone else’s AI pictures?', a: 'Not if we can help it. We start with a clear visual plan built around your brand, then finish every piece by hand, so it looks like you and not like a template.' },
      { q: 'Can you match the brand I already have?', a: 'Yes. Send us your logo, colours and anything you love, and we’ll make everything fit. If you don’t have a brand yet, we can create one with you.' },
      { q: 'Do you make videos too, or just pictures?', a: 'Both! We make campaign and product pictures, plus short videos and loops for social, all with the same look so they feel like one family.' },
      { q: 'What will I get at the end?', a: 'A tidy, clearly named collection of everything we made, ready for every channel you use. Just grab what you need and post.' },
      { q: 'Can I start with just a few pieces?', a: 'Absolutely. Start small with one set of pictures or one short video, and add more whenever you’re ready.' },
    ],
    metaTitle: 'Content made faster, still on brand',
    metaDescription:
      'Auverta mixes a creative eye with clever AI tools to make ad films, images and videos that look like your brand, not like a robot made them.',
    cases: [
      { slug: 'ai-case-01', title: 'A season in pictures', image: '/images/sheet/14.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: moodboard.', 'Placeholder step: generation and selection.', 'Placeholder step: retouch.'] },
      { slug: 'ai-case-02', title: 'Polished product shots', image: '/images/sheet/16.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: shot list.', 'Placeholder step: production.', 'Placeholder step: delivery.'] },
      { slug: 'ai-case-03', title: 'Loops that stop thumbs', image: '/images/sheet/12.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: concept.', 'Placeholder step: motion.', 'Placeholder step: cut-downs.'] },
    ],
  },
  {
    slug: 'digital-marketing',
    title: 'Digital marketing',
    short: 'Ads, posts and launch plans that keep things moving.',
    headline: ['Marketing that', 'moves', 'people.'],
    intro:
      'We plan and run your ads and social campaigns, make the creative for each platform, and report back in plain words.',
    image: '/images/super-power/digital-marketing.webp',
    pill: 'Marketing',
    ticker: ['Meta ads', 'Google ads', 'Social media', 'Launch support', 'Reporting'],
    includes: [
      { title: 'The channel plan', body: 'We work out where your people hang out and what to say to them there. Meta (that’s Facebook and Instagram), Google, social media or all three: we pick the mix that fits your goals and budget, so you’re never guessing.' },
      { title: 'The creative', body: 'Ads and posts built to suit each platform. Meta ads, Google ads and social posts, each with the right size, style and words for where it will be seen. Pictures, videos and copy that stop the scroll and still sound like you.' },
      { title: 'The launch push', body: 'A clear plan for the weeks around your launch. Teasers before, buzz on the day and follow-ups after, across ads and social, so your big moment doesn’t go quietly.' },
      { title: 'The report card', body: 'Plain-language reports with clear next steps. No confusing charts and no jargon. We tell you what worked, what didn’t and what we’ll do next, so you always know where your money went.' },
    ],
    flow: flow([
      'We learn your business, your customers and what you’ve tried before.',
      'We pick the channels and the message that fit your goals and budget.',
      'We make the ads and posts, then set everything up ready to run.',
      'We switch it on, watch it closely and tweak as we go.',
      'We keep what works, change what doesn’t and report back in plain words.',
    ]),
    faqTitle: 'Marketing questions?',
    faq: [
      { q: 'Which platforms do you run ads on?', a: 'Meta (that’s Facebook and Instagram) and Google, plus social media campaigns. Not sure where to start? We’ll work out the best mix for your goals and budget.' },
      { q: 'Do you make the ads as well as run them?', a: 'Yes. We make the pictures, videos and words for each platform, then run the campaigns, all in one place. No juggling lots of different people.' },
      { q: 'How much should I spend on ads?', a: 'It depends on your goals and your business. After our first chat we’ll suggest a starting budget that makes sense, and we’ll explain why.' },
      { q: 'How will I know if it’s working?', a: 'We send plain-language reports with clear next steps. No confusing charts, no jargon, no mystery.' },
      { q: 'Can you help with a product or business launch?', a: 'Absolutely. We plan the weeks before, during and after your launch, across ads and social, so your big moment gets the attention it deserves.' },
      { q: 'Can I start with just ads, or just social?', a: 'Of course. Start with one thing and add more whenever you’re ready.' },
    ],
    metaTitle: 'Marketing that moves people',
    metaDescription:
      'Auverta plans and runs Meta ads, Google ads and social campaigns, with creative made for each platform and reports in plain words.',
    cases: [
      { slug: 'marketing-case-01', title: 'A launch that lands', image: '/images/sheet/06.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: audience research.', 'Placeholder step: creative.', 'Placeholder step: launch.'] },
      { slug: 'marketing-case-02', title: 'Social, relaunched', image: '/images/sheet/11.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: content pillars.', 'Placeholder step: posting system.', 'Placeholder step: review.'] },
      { slug: 'marketing-case-03', title: 'Ads, set up right', image: '/images/sheet/07.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: tracking.', 'Placeholder step: ad sets.', 'Placeholder step: optimisation.'] },
    ],
  },
  {
    slug: 'seo',
    title: 'SEO (getting found)',
    short: 'Small fixes that keep adding up.',
    headline: ['Be the answer people', 'find', '.'],
    intro:
      'We help people find you on Google and in AI answers. We fix what’s holding your site back, plan what to write and report back in plain words.',
    image: '/images/super-power/seo.webp',
    pill: 'Getting found',
    ticker: ['Site check-up', 'Topic plan', 'AI answers', 'Progress reports'],
    includes: [
      { title: 'The site check-up', body: 'We give your website a full check-up: how fast it loads, whether Google can see all your pages and how everything fits together. Then we hand you a fix list, with the most important things first, so you start with the quick wins.' },
      { title: 'The topic plan', body: 'We work out what your customers are really searching for, then match each topic to a page on your site. You get a clear plan of what to write, where it goes and what comes first, so every page has a job to do.' },
      { title: 'Ready for AI answers', body: 'More and more people ask AI assistants instead of searching. We set up your pages so those tools can understand them and quote you. Clear answers, tidy labels behind the scenes and no guesswork.' },
      { title: 'The progress report', body: 'Plain-language updates on where you show up and how many people visit. No confusing charts and no jargon. We tell you what moved, why it moved and what we’ll do next.' },
    ],
    flow: flow([
      'We check how easy you are to find today, and who’s ahead of you.',
      'We pick the topics and questions you should be the answer to.',
      'We fix the site and write or tidy the pages.',
      'We publish it and make sure Google and AI tools can read it.',
      'We watch what moves, keep what works and report back in plain words.',
    ]),
    faqTitle: 'Questions about getting found?',
    faq: [
      { q: 'What do SEO, AEO and GEO mean?', a: 'SEO is about showing up on Google. The other two are about being picked as the answer by AI assistants. You don’t need to learn the letters. We handle all three, so people find you wherever they ask.' },
      { q: 'How long until I see a difference?', a: 'Some fixes help quickly. Bigger changes usually take a few months to build up. We’ll be honest about what to expect, and we’ll show you progress along the way.' },
      { q: 'Can you promise me the number one spot?', a: 'No one honestly can, and be careful of anyone who says they can. What we promise is a clear plan, steady work and plain-language reports so you can see what’s changing.' },
      { q: 'Do you write the content too?', a: 'We plan what to write and where it goes, and we can help get it made. Tell us what you need and we’ll work out the best way to do it together.' },
      { q: 'How will I know it’s working?', a: 'We send plain-language reports on where you show up and how many people visit, with clear next steps. No confusing charts, no jargon.' },
      { q: 'Can I start small?', a: 'Of course. Many people start with the site check-up and add more when they’re ready.' },
    ],
    metaTitle: 'Be the answer people find',
    metaDescription:
      'Auverta helps your site get found on Google and in AI answers, with a site check-up, a topic plan and progress reports in plain words.',
    cases: [
      { slug: 'seo-case-01', title: 'A faster, tidier site', image: '/images/sheet/10.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: audit.', 'Placeholder step: fixes.', 'Placeholder step: monitoring.'] },
      { slug: 'seo-case-02', title: 'One hub, many answers', image: '/images/workflow/notion-card.jpg', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: keyword map.', 'Placeholder step: hub structure.', 'Placeholder step: publishing.'] },
      { slug: 'seo-case-03', title: 'Quoted by AI', image: '/images/sheet/13.webp', challenge: 'Placeholder: the client problem goes here once the case study is approved.', approach: ['Placeholder step: question research.', 'Placeholder step: structured answers.', 'Placeholder step: tracking.'] },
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
