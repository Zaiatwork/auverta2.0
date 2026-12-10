@AGENTS.md

# Auverta 2.0

Marketing site for Auverta Studio. Redesign in progress, built section by section from Figma.

## Source of truth
- Figma file `Qh1zXpU1ROMGVd7lY0Llqi`, frame "Auverta Desktop" (node `3:2`). Ignore frame `10:1219` (another company's page).
- Read sizes, colours and text styles from the Figma MCP (load figma-design-to-code first). Never guess fonts.
- Status: home page lives in `src/components/sections/*` (zoom-through = `src/components/powers/PowersJourney.tsx`, display-only cards). Landing pages `/lp/<service>`, service pages `/services/<service>` and case studies `/services/<service>/<case>` are built from `content/offers.ts` with `src/components/lp/*`. Design rules: `DESIGN-SYSTEM.md`.

## Stack
Next.js App Router, TypeScript strict, Tailwind v4, next/font/google. GSAP + ScrollTrigger + one site-wide Lenis layer (`components/common/SmoothScroll.tsx`, `src/lib/motion.ts`). framer-motion only where it already is (flow helix, footer wordmark); don't add more.

## Tokens
Only in `app/globals.css` `@theme`. Components use utilities (`bg-violet`, `text-night`), never raw hex.
Palette (as shipped in `@theme`; Figma frame 3:2 has no colour variables): violet #5a1cff, night #130d2a (logo-ink uses the same), pink #ff3fa4, lime #baff00, blush #facce5, lilac #eeebf6 / #e9e3f5, fog #efefef, paper #faf9fc base. Short aliases (`--lime` etc.) in `:root` point at these; never repeat a hex.
Fonts (`app/layout.tsx`): Bricolage Grotesque display, Inter UI and labels (`font-mono` token = Inter), Anton footer wordmark only.
Never use a monospace font (JetBrains Mono or any other): the owner says it makes the site look AI-made. ESLint blocks it.
Licensed fonts (GHIGA, Grift) are not used and must never be committed to this public repo.

## Structure (keep every file small)
- One component per file. Sections in `components/<section>/`, shared pieces in `components/ui/`.
- Copy and links live in `content/`, not inside components.
- A change to one thing is a one-file edit. Do not search the whole project: use `graphify-out/` or a targeted grep in one folder.

## Motion
One text reveal everywhere (`WordReveal` + `useWordReveal`, or `RevealSection` on new pages). Parallax via `ParallaxImage` (scrub 0.8, fine pointers only). Each has a `prefers-reduced-motion` fallback. Animate transform and opacity only. Timings in `DESIGN-SYSTEM.md`.

## Preview and checks
- Push to `main` builds the GitHub Pages preview (`.github/workflows/pages.yml`). Not deployed to Hostinger yet.
- Before saying done: `npm run typecheck`, `npm run lint`, `PAGES=1 npm run build`, `npm run links`, screenshots at 390, 768 and 1440.
- Placeholder content must be visibly marked. No invented clients, stats or prices.
