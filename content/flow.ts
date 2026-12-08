// "Our Flow" words. One section (src/components/sections/FlowTunnelSection.tsx) shows these on every page.
// Heading, sub-line, FAQ link and step words below are shared. A Super Power page can give its cards
// their own tag and line with `flow` in content/offers.ts; the heading stays the same everywhere.

/** The five steps: number, name and picture. */
export const FLOW_STEPS = [
  { step: '01', title: 'Discovery', img: '/images/flow/discovery.webp' },
  { step: '02', title: 'Strategy', img: '/images/flow/strategy.webp' },
  { step: '03', title: 'Build', img: '/images/flow/build.webp' },
  { step: '04', title: 'Launch', img: '/images/flow/launch.webp' },
  { step: '05', title: 'Grow', img: '/images/flow/grow.webp' },
]

export const HOME_FLOW = {
  heading: 'How we work',
  accent: '(it’s easier than you think).',
  subline: 'Five simple steps from “hello” to “wow”.',
  faqLink: 'Got questions? Peek at the FAQ',
  steps: [
    { meta: 'Let’s get nosy.', line: 'We chat, ask lots of questions and soak up everything about you, your customers and your dreams.' },
    { meta: 'Plot the plan.', line: 'We turn what we learned into a clear, simple plan: what to make, who it’s for and how it wins hearts.' },
    { meta: 'Make the good stuff.', line: 'Designs, words, pictures, pages. We craft it, you react, we polish until it sparkles.' },
    { meta: 'Press the big button.', line: 'We check everything twice, then take it live. Cue the confetti.' },
    { meta: 'Keep the momentum.', line: 'Launch day is just the start. We watch what’s working and do more of it.' },
  ],
}
