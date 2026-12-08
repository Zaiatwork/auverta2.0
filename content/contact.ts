// Contact overlay words. Hints, choices, consent and button come from "Auverta Website Copy", section 8.
export const CONTACT = {
  cta: ["Let's work", 'together'] as const,
  pitch: "Work with us if average isn't your thing. Drop it, we'll build it!",
  button: 'Say hello',
  title: ["Let's work", 'together'] as const,
  placeholders: {
    name: 'What should we call you?',
    email: 'Where can we reach you?',
    phone: 'Optional. Only if you like a good call.',
    message: 'Tell us about your idea, your business or your wildest hope. Messy is fine.',
  },
  interestLabel: 'I’m curious about…',
  interestHint: 'Pick one (or surprise us)',
  interests: [
    'Branding & Identity',
    'A Website',
    'AI Content',
    'Digital Marketing',
    'SEO (being found on Google)',
    'A bit of everything',
    'Not sure yet, help!',
  ],
  consent: 'I’m happy for Auverta to get in touch about this.',
  send: 'Send it our way',
  // Remove once the form has a backend.
  mailtoNote: 'Heads up: “Send” opens your email app with everything filled in. Just press send there and you’re done.',
}
