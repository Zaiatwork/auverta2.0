// Super Powers cards: 40 (ring of 40, then an 8 x 5 wall), the density of the premotio.com reference.
// PLACEHOLDER media: every local site image stands in until the real reels / clips / AI visuals / UGC ads are supplied.
// Only 28 unique images exist, so cards 29-40 reuse 1-12: on the ring a repeat sits 12 cards away, never next to itself.
// Add real media to SOURCES (no founders photos: those people are invented). For a video tile:
// { type: 'video', src: '/video/x.mp4', poster: '/images/x.webp', category }.
export type Category = 'reel' | 'meme' | 'ai' | 'business' | 'ugc'
export type Tile = { type: 'video' | 'image'; category: Category; src: string; poster?: string }

export const TILE_COUNT = 40
const ORDER: Category[] = ['reel', 'meme', 'ai', 'business', 'ugc'] // cycled, so neighbours never match
const SOURCES = [
  '/images/super-power/web.webp', '/images/super-power/ai-content.webp', '/images/super-power/digital-marketing.webp',
  '/images/super-power/creative.webp', '/images/super-power/seo.webp',
  '/images/flow/discovery.webp', '/images/flow/strategy.webp', '/images/flow/build.webp', '/images/flow/launch.webp', '/images/flow/grow.webp',
  '/images/articles/art-01.jpg', '/images/articles/art-02.jpg', '/images/articles/art-03.jpg',
  '/images/auva/auva-banner.jpg', '/images/auva/auva-card-hero.jpg', '/images/auva/auva-s01.jpg', '/images/auva/auva-s02.jpg',
  '/images/auva/auva-solo.jpg', '/images/auva/auva-top-hero.jpg', '/images/auva/pose-curious.jpg', '/images/auva/pose-excited.jpg',
  '/images/auva/pose-happy.jpg', '/images/auva/pose-surprised.jpg', '/images/auva/pose-thinking.jpg',
  '/images/workflow/framer-card.jpg', '/images/workflow/notion-card.jpg', '/images/workflow/team-card.jpg',
  '/images/industries/climate-landscape.jpg',
]
const UNIQUE = [...new Set(SOURCES)]

export const TILES: Tile[] = Array.from({ length: TILE_COUNT }, (_, i) => ({
  type: 'image',
  category: ORDER[i % ORDER.length],
  src: UNIQUE[i % UNIQUE.length],
}))
