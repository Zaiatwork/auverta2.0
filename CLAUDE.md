@AGENTS.md

# Auverta 2.0

Marketing site for Auverta Studio. Redesign in progress, built section by section from Figma.

## Source of truth
- Figma file `Qh1zXpU1ROMGVd7lY0Llqi`, frame "Auverta Desktop" (node `3:2`). Ignore frame `10:1219` (another company's page).
- Read sizes, colours and text styles from the Figma MCP (load figma-design-to-code first). Never guess fonts.
- The Figma sticky-stack bands (nodes 51:2779 to 51:2784) are NOT built. Other sections are added one at a time when the user asks.

## How we work
Follow the `auverta-studio` skill (`.claude/skills/auverta-studio/`) for every request: show 3 live concepts in `/lab/<section>/` before building, change one section at a time, full checks only before push.

## Map (read this instead of searching)
Live home page `app/page.tsx`, top to bottom:
| Section | Component | Copy |
|---|---|---|
| Header + hero | `components/hero/` (Hero, LetterDrop, SiteHeader, Logo, LogoMark) | `content/hero.ts` |
| Super Powers (GSAP) | `components/superpowers/SuperPowers.tsx` | `content/superPowers.ts`, `content/superPowerTiles.ts` |
| Why Auverta statement | `components/EdgeScene.tsx` | `content/sections.ts` |
| Our Flow (framer-motion) | `components/ServicesTunnel.tsx` | `content/sections.ts` |
| Contact | `components/contact/` | `content/contact.ts`, `content/site.ts` |
| FAQ | `components/faq/FaqSection.tsx` | `content/faq.ts` |
| Footer | `components/footer/` | `content/site.ts` |
Section eyebrows/titles for all of the above: `content/sections.ts`.
Global: `app/layout.tsx`, `app/globals.css` (tokens), `components/common/` (VideoPreloader, LogoFlight, cursor), `components/ui/` (shared).
Assets: originals from the owner in `res/Resources ( NEW )/` (AUVA mascot SVGs, Flow GIFs, Super Power images, videos). Optimised copies in `public/images/<section>/`.
Inspiration: `docs/reference/prototype.html`, `visual.html` (services stack test).
Old v1 folders (`components/home`, `layout`, `namma`) were deleted on 2026-11-30 (they're in git history). `app/about` and `app/services` are still v1 pages: they use invented founders and old tokens and need a redesign. `docs/progress.md` is the old v1 milestone plan.
Lab: `app/lab/<section>/` holds design concepts that are being compared (not linked, noindex). Delete each one once its concept is chosen.

## Stack
Next.js App Router, TypeScript strict, Tailwind v4, next/font/google. Lenis smooth scroll site-wide (`common/SmoothScroll`, added 2026-11-30 so Super Powers glides like premotio.com; anchors jump instantly, paused during the intro video, off for reduced motion). framer-motion only for `ServicesTunnel` (its one pinned section). GSAP ScrollTrigger for `superpowers/SuperPowers` (scatter → rolodex ring → tilted wall → one full-screen page per service), modelled on premotio.com. Its 40 cards are drawn in WebGL by `superpowers/CardScene.ts` (three.js, loaded with import(): bent pages, depth-of-field, velocity blur + RGB split); the timeline animates plain state objects in CSS px/deg. Hero title is `hero/LetterDrop` (GSAP, chosen 2026-11-30 from 3 lab concepts): letters bounce in after the preloader, Auva lands on top. `MaskedHeading` (GSAP) is kept in `components/ui/` but unused.

## Tokens
Only in `app/globals.css` `@theme`. Components use utilities (`bg-violet`, `text-night`), never raw hex.
Palette (Figma): violet #5a1cff, night #130d2a, logo-ink #1a0a4a, pink #ff3fa4, fog #efefef, lime #c8ff00, white base.
Fonts: headings Antonio 700 (`font-headline`, tall condensed caps, from DESIGNSYSTEM.md, chosen 2026-12-01), Inter UI, Boldonse (`font-display`) only for the AUVERTA wordmark. Host Grotesk appears in later sections, not loaded yet.
Licensed fonts (GHIGA, Grift) are not used and must never be committed to this public repo.
Sizes, rhythm, radii and motion follow premotio.com (measured 2026-11-30, raw values in `design-spec/*.json`): the "Premotio spec" block in `@theme` plus per-breakpoint vars in `:root` (<768 / 768-1279 / >=1280). Use `px-layout`, `text-headline`, `text-statement`, `text-feature`, `text-caption`, `text-nav`, `text-link`, `h-btn-h`/`h-btn-lg-h`. Boldonse headings add `leading-headline-display` (same visible line gap as premotio). Colours and fonts stay the brand's.

## Structure (keep every file small)
- One component per file. Sections in `components/<section>/`, shared pieces in `components/ui/`.
- Copy and links live in `content/`, not inside components.
- A change to one thing is a one-file edit. Do not search the whole project: use the Map above or a targeted grep in one folder.

## Motion
Only `FadeIn`, `Magnet`, the hero `LetterDrop` and the `ServicesTunnel` scroll cards. Each has a `prefers-reduced-motion` fallback. Animate transform and opacity only.

## Preview and checks
- Push to `main` builds the GitHub Pages preview (`.github/workflows/pages.yml`). Not deployed to Hostinger yet.
- Small change: screenshot only that section at 390 and 1440 on the running dev server. No build.
- Before push: `npm run typecheck`, `npm run lint`, `PAGES=1 npm run build`, screenshots at 390, 768 and 1440 next to the Figma screenshot.
- Placeholder content must be visibly marked. No invented clients, stats or prices.
