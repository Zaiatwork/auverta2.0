# Auverta design system

Taken from the live home page (`app/page.tsx` → `src/components/sections/*`). Every new page follows this. No new fonts, colours or effects.

**Vibe in one line:** a bright, lilac-tinted paper page with heavy, tightly tracked display type, one violet word in (brackets), pink pills that fill with lime on hover, and calm, fast motion.

## Fonts (`app/layout.tsx`, next/font)

| Token | Font | Used for |
|---|---|---|
| `font-display` | Bricolage Grotesque 700/800 | Headlines, card titles, FAQ questions |
| `font-sans` | Inter | Body, buttons, nav |
| `font-mono` | Inter (token name kept; no monospace font on this site) | Eyebrows, index numbers, meta labels, chips |
| `font-condensed` | Anton | Footer wordmark only |

**Never use a monospace font** (JetBrains Mono, Fira Code, `monospace`, etc.): it makes the site read as an AI/dev template. ESLint blocks it.

## Type scale

| Role | Classes |
|---|---|
| Hero h1 | `auverta-headline text-[clamp(48px,12vw,72px)] md:text-[clamp(56px,8.6vw,132px)]` |
| Section h2 | `auverta-headline text-[clamp(40px,5.4vw,88px)]` (About 78, FAQ/CTA 88) |
| Card title | `font-display text-xl md:text-2xl font-extrabold tracking-[-0.03em]` |
| Eyebrow | `auverta-eyebrow` (Inter 11px, uppercase, 0.16em) — often numbered: `01. About us` |
| Body | `text-base md:text-lg leading-[1.6–1.68] text-night/75`, max `46–54ch` |
| Meta | `font-mono text-[10px] uppercase tracking-[0.14–0.16em] text-night/55` |

`auverta-headline` = display 800, `letter-spacing -0.04em`, `line-height 0.92`, `text-wrap: balance`.
Signature: one word per headline in `text-violet`, written in brackets: `(possibility)`, `(like)`, `(outcomes)`. On violet surfaces that word is `text-lime`.

## Colours (`app/globals.css` `@theme`)

| Token | Hex | For |
|---|---|---|
| `paper` | #faf9fc | Page background |
| `lilac` / `lilac-2` | #eeebf6 / #e9e3f5 | Radial glow behind heroes, card fills |
| `night` | #130d2a | Text, footer, dark surfaces (`/60`–`/80` for secondary text, `/10`–`/15` hairlines) |
| `violet` | #5a1cff | Accent word, links on hover, CTA band background, focus ring on light |
| `pink` | #ff3fa4 | Primary pill button |
| `lime` | #baff00 | Hover fill of buttons, hero underline, accent word on violet, focus ring on dark |
| `blush` | #facce5 | Card accent only |

Hero background: `bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)]`.

## Spacing and layout

- Section padding: `px-[clamp(20px,5vw,72px)] py-[clamp(52px,6.5vw,88px)]`
- Content width: `mx-auto max-w-[1280px]`
- Two-column sections: `grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16`
- Sections divided by `border-t border-night/10`
- Header is fixed, 64px (`h-16`): first section starts at `pt-24 md:pt-28`

## Radii and shadows

- Pills and buttons: `rounded-full`
- Photo cards: `rounded-[20px]`; flow cards `rounded-[22px]`; portal frames 14px
- Card shadow: `.auverta-card-shadow` (0 18px 46px rgba(19,13,42,.08)); hover `.auverta-card-shadow-hover`
- Pink button shadow: `0 10px 26px rgba(255,63,164,.24)`, on hover lime glow `0 14px 34px rgba(186,255,0,.42)`

## Components to reuse

- `ConnectButton` (pink / white, sm / md / lg): the only primary button. Lime liquid fill on hover.
- Text link: `group inline-flex gap-2 border-b border-night/25 pb-1.5 text-sm font-semibold hover:text-violet hover:border-violet` with an arrow that nudges on hover.
- `WordReveal` + `useWordReveal`: every headline. Body elements get `data-body-reveal`.
- `PhotoCard`: image card with mono index + title + meta strip.
- FAQ accordion (`FaqSection` pattern): `+ / −` ring, one open at a time.
- CTA band (`CtaSection` pattern): `bg-violet`, white headline, lime eyebrow and accent word, white `ConnectButton`.
- Header + FooterSection: shared chrome on every page.

## Motion

| What | Timing | Ease |
|---|---|---|
| Headline word mask reveal | 0.85s, stagger 0.07, words from `yPercent: 110` | `power3.out` |
| Body fade-up | 0.6s, stagger 0.06, from `y: 16, opacity: 0`, starts 0.35s before words end | `power3.out` |
| Section trigger | `start: 'top 80%'`, `once: true` | |
| Button fill | 0.5s | `cubic-bezier(0.22,1,0.36,1)` |
| Hovers | 200–300ms colour / transform | ease-out |
| Smooth scroll | Lenis `duration 1.15`, expo-out easing, driven by the GSAP ticker | |
| Scrubbed scenes | `scrub: 0.65` (zoom-through), parallax `scrub: 0.8` | |

Rules: animate `transform` and `opacity` only. Hero = strongest reveal (waits for preloader), section headings = scroll reveal, paragraphs fade as one block, never word by word. `prefers-reduced-motion`: no Lenis, no parallax, everything visible at once.

## Placeholders

Anything we don't know yet (clients, results, prices) uses the `Placeholder` tag: dashed outline, small uppercase label, text "Placeholder". Never invent numbers.
