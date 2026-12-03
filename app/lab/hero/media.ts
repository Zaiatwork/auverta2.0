// LAB: the site's own images for the three hero concepts (no stock, no recognisable characters).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const SHOTS = [
  'images/super-power/web.webp', 'images/super-power/ai-content.webp', 'images/super-power/digital-marketing.webp',
  'images/super-power/creative.webp', 'images/branding.webp', 'images/super-power/seo.webp',
  'images/web-development.webp', 'images/ai-content.webp', 'images/digital-marketing.webp', 'images/auva/auva-banner.jpg',
].map((p) => `${BASE}/${p}`)
export const AUVA = `${BASE}/auva/auva-happy.svg`
export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
