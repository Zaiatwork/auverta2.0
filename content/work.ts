import type { Project } from '@/types/content'

// DRAFT: titles, categories and tags are from the brief. Clients and descriptions stay placeholders
// until verified case studies exist (no invented clients or claims). " (draft)" is stripped from meta descriptions.
const DRAFTS: Omit<Project, 'client_name' | 'blurb' | 'bg' | 'fg'>[] = [
  { id: 'matera', slug: 'matera-art', title: 'Matera Contemporary', category: 'Branding & Immersive Web', tags: 'Branding · Next.js · 3D', year: '2026', mood: 'wow', thumbnail_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop' },
  { id: 'chance', slug: 'chance-parfums', title: 'Chance Haute Parfumerie', category: 'E-Commerce & 3D Motion', tags: 'Webflow · Motion · Identity', year: '2026', mood: 'happy', thumbnail_url: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?q=80&w=1200&auto=format&fit=crop' },
  { id: 'silvr', slug: 'silvr-capital', title: 'Silvr Venture Platform', category: 'Fintech & Design System', tags: 'Next.js · Design System', year: '2026', mood: 'cool', thumbnail_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop' },
  { id: 'intramuros', slug: 'intramuros-design', title: 'Intramuros Architecture', category: 'Spatial Design & WebGL', tags: 'WebGL · Editorial · Direction', year: '2026', mood: 'wink', thumbnail_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop' },
  { id: 'hyperion', slug: 'hyperion-labs', title: 'Hyperion AI Compute', category: 'Brand Identity & WebGL', tags: 'AI Systems · WebGL · Growth', year: '2026', mood: 'wow', thumbnail_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop' },
]

export const PROJECTS: Project[] = DRAFTS.map((p) => ({
  ...p,
  client_name: 'Client (placeholder)',
  blurb: `${p.title}: ${p.category.toLowerCase()} project by Auverta Studio. Case study in progress. (draft)`,
  bg: '#1c1a2e',
  fg: '#f5f0ff',
}))

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug || p.id === slug)
