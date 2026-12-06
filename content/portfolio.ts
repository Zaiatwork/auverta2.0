import type { WorkGalleryItem } from '@/src/components/ui/CurvedWorkGallery'

// DRAFT: titles, disciplines, years and images are from the brief. Clients, outcomes and summaries
// are placeholders until verified case studies exist (no invented clients or stats).
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const PENDING_CLIENT = 'Client (draft)'
const PENDING_OUTCOME = 'Outcome metric pending (placeholder)'

export const PORTFOLIO_DISCIPLINES = ['All', 'Brand', 'Web', 'AI Content', 'Growth & SEO'] as const
export type PortfolioDiscipline = (typeof PORTFOLIO_DISCIPLINES)[number]

export const PORTFOLIO_FLAG = 'Draft projects. Verified case studies coming'

export const PORTFOLIO_ITEMS: WorkGalleryItem[] = [
  { id: 'matera-contemporary', index: '01', title: 'Matera Contemporary', discipline: 'Brand', year: '2026', image: `${BASE}/images/branding.webp`, deliverables: ['Brand Identity', 'Design System', 'Art Direction'] },
  { id: 'silvr-venture', index: '02', title: 'Silvr Venture Platform', discipline: 'Web', year: '2026', image: `${BASE}/images/web-development.webp`, deliverables: ['Flagship Web', 'Component Library'] },
  { id: 'hyperion-ai', index: '03', title: 'Hyperion Studio Lab', discipline: 'AI Content', year: '2026', image: `${BASE}/images/ai-content.webp`, deliverables: ['AI Content System', 'Campaign Visuals'] },
  { id: 'chance-parfums', index: '04', title: 'Chance Haute Parfumerie', discipline: 'Brand', year: '2025', image: `${BASE}/images/sheet/14.webp`, deliverables: ['Visual Direction', 'Storefront UX'] },
  { id: 'intramuros-architecture', index: '05', title: 'Intramuros Architecture', discipline: 'Web', year: '2026', image: `${BASE}/images/sheet/10.webp`, deliverables: ['Spatial Web', 'Art Direction'] },
  { id: 'northline-growth', index: '06', title: 'Northline Organic Search', discipline: 'Growth & SEO', year: '2025', image: `${BASE}/images/digital-marketing.webp`, deliverables: ['Technical SEO', 'Content Engine'] },
].map((p) => ({
  ...p,
  client: PENDING_CLIENT,
  outcome: PENDING_OUTCOME,
  summary: `Placeholder. The ${p.discipline.toLowerCase()} case study for ${p.title} goes here once it is approved.`,
}))
