# Auverta Studio

Marketing site for Auverta Studio. Next.js (App Router), TypeScript, Tailwind v4, GSAP + ScrollTrigger with Lenis smooth scroll. See `CLAUDE.md` for project rules and `DESIGN-SYSTEM.md` for the visual system.

## Run
```bash
npm install
npm run dev        # http://localhost:3000
```
No environment variables are needed to run the site. `.env.example` lists mail and Turnstile keys for a future contact backend; today the contact form opens the visitor's email app.

## Checks
```bash
npm run typecheck
npm run lint
PAGES=1 npm run build   # static export to out/, served under /auverta2.0
npm run links           # internal links on the export
npm run shots           # screenshots at 390 / 768 / 1440 (needs a running server)
npm run verify          # all of the above plus e2e, axe and Lighthouse
```

## Deploy
A push to `main` builds the GitHub Pages preview (`.github/workflows/pages.yml`). The site is not on Hostinger yet.

## Content
Copy and links live in `content/`. Anything not yet supplied by the owner is listed in `content/PLACEHOLDERS.md` and shown on the page with a visible placeholder flag.

## Fonts
Bricolage Grotesque, Inter, JetBrains Mono and Anton load through `next/font/google`. Licensed brand fonts (GHIGA, Grift) are not used and must never be committed.
