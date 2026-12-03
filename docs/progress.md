# Progress

Loop per milestone: build, `npm run verify`, four reviewers in parallel, fix blockers and majors, re-run. Max 5 iterations.

| Milestone | Status |
|-----------|--------|
| M0 plan, scaffold, tokens, verify scripts, agents | Done |
| M1 shell: nav, footer, transitions, preloader, cursor, Auva, providers | Done |
| M2 Home | Built. **One gate open: Lighthouse performance and LCP** (see below). Waiting for owner review of screenshots. |
| M3 Work + case template | Not started |
| M4 Services + segment pages | Not started |
| M5 Pricing, Method, Studio, FAQ, Contact, legal, 404 | Not started |
| M6 Journal (MDX, two flagged drafts) | Not started |
| M7 SEO pass (JSON-LD, per-route OG images) | Not started |
| M8 Security pass (proxy.ts nonce CSP) | Not started |
| M9 Performance, accessibility, mobile polish | Not started |
| M10 Final review + deploy checklist | Not started |

## M2 gate results (final run)

| Gate | Result |
|------|--------|
| Typecheck, lint, build | Pass |
| Routes 200 / console errors / axe serious+critical / internal links | Pass (24 routes, 24 links, 0 errors) |
| Lighthouse accessibility, best practices, SEO (mobile, 5 key routes) | Pass (>= 0.95 each) |
| Lighthouse CLS | Pass |
| `npm audit --omit=dev` | Pass (0 vulnerabilities after `npm audit fix`; `source-map-js` was high) |
| Horizontal overflow 320 to 1920 px | 0 px |
| 11 route changes: heap, pin spacers, wipe, console | Flat 10 MB, 2 spacers on home and 0 elsewhere, wipe never stuck, 0 errors |
| **Lighthouse performance >= 0.9 and LCP <= 2.5 s** | **Fail locally**: home 0.67 / LCP 3.3 s, other routes 0.76-0.80 / LCP ~3.1 s |

### Why the performance gate is open
- This host measures a Lighthouse CPU benchmark of about 540-670 (very low) with ~1.8 GB RAM free.
- Same machine, same Next and React versions: a plain HTML page scores 0.97; a stock Next.js "hello world" scores **0.77 (TBT 1,108 ms)**. Our stub pages score 0.76-0.80, so they are not worse than stock Next here.
- Observed (real) LCP on stub pages is about 0.9-1.0 s; the 3.1 s figure is Lighthouse's simulated value.
- Home is the outlier (0.67). Its extra cost is not yet isolated; M9 owns that investigation.
- Nothing was loosened. Re-measure on Vercel or CI before treating it as a regression either way.

### What was done to protect performance
Motion code (GSAP, ScrollTrigger, Draggable, Lenis, cursor, wipe) loads as islands on first user interaction; the preloader, hero entrance, marquee, hover effects and speech bubble are CSS-only; links prefetch on hover instead of on load.

## M2 reviewer findings and disposition

Reviewers: design-critic, seo-auditor, security-reviewer and qa-perf. All four hit host process-limit errors (`fork: Resource temporarily unavailable`) because they ran at the same time, so they produced static reviews and no measurements. The lead re-ran every check serially (audit, git history scan, live HTML, screenshots, leak test).

| Reviewer | Finding | Disposition |
|----------|---------|-------------|
| design | Hero pill scrolls before pins exist (major) | Fixed: `lib/island.ts`, `ScrollTrigger.refresh()` in HomeEffects |
| design | Stickers over closing headline (major) | Fixed: stickers below headline, 3 on small screens |
| design | Auva can overlap content on mobile (major) | Fixed: Auva is in flow under 720 px |
| design | Hard-coded colors, third easing, signature-effect stacking, touch states, eyebrow/heading repeats, preloader length, WorkList aria | Fixed (tokens, `--ease-transition` on loops, skew only on Paths, focus/click on path cards, path-specific button labels, 0.95 s preloader that never blocks clicks) |
| design | Off-scale sizes (padding, min-heights) | Partly fixed (`--text-12`); the rest is deferred to M9 |
| seo | No canonical or page-level OG on home (major) | Fixed |
| seo | No OG/Twitter image (major) | Fixed: `app/opengraph-image.tsx`, `app/twitter-image.tsx`, explicit in `lib/seo.ts` |
| seo | Services missing from nav, `lastModified`, duplicate case title | Fixed |
| seo | Stub pages indexable | Accepted until M3-M6; site not public yet |
| security | No blockers; minors | Fixed: `Secure` cookie flag, `.lighthouseci` ignored, `.env.example` added; M5/M8 items stay scheduled |
| qa-perf | Could not run | Re-run by lead (table above) |

## Open questions for the owner
1. Public contact email (currently a flagged placeholder, `hello@auverta.studio`).
2. Whether the open performance gate should be re-measured on Vercel/CI before continuing to M3.
3. `public/images/founders/*.jpg`: real people, confirm they agreed to publication.

## Preloader handoff check (2026-11-29)

Production build (`npm run build` + `next start`), headless Chrome (Playwright, `channel: chrome`), 1440 x 900, `--autoplay-policy=no-user-gesture-required`, fresh context per run. Every animation frame sampled from the first frame of the document; times are ms from that frame. "Lift" = first frame the curtain has its `-translate-y-full` class. "Rises" = first frame opacity > 0.01. Video duration read from the element: 5.000 s.

Typecheck pass, lint 0 errors (14 old warnings), build pass (34/34), after the fix below.

| Measure | Fresh visit | Reload (same context) | Reduced motion | Slow 4G | Video never starts |
|---|---|---|---|---|---|
| `data-preloader` values seen | on, lift, removed | never set | never set | on, lift, removed | on, lift, removed |
| Curtain on first frame | display block | display none | display none | display block | display block |
| Video first playing (ms) | 1551 | - | - | 7202 | never |
| Lift starts (ms) | 6382 | - | - | 13914 | 9503 |
| `video.currentTime` at lift (s) | 4.670 | - | - | 4.671 | 0 |
| Time left in video at lift (s) | 0.330 | - | - | 0.329 | - |
| Max header nav / first letter opacity while "on" | 0 / 0 | - | - | 0 / 0 | 0 / 0 |
| `lift` flag set, after lift (ms) | 250 | - | - | 250 | 267 |
| First letter rises, after lift (ms) | 284 | - | - | 285 | 301 |
| Header nav rises, after lift (ms) | 334 | - | - | 333 | 352 |
| Header nav first exists / rises / fully visible (ms) | 106 / 6717 / 7216 | 76 / 234 / 879 | 143 / 143 / 143 | 904 / 14247 / 14747 | 673 / 9855 / 10355 |
| h1 `left` min / max (px) | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| First letter `left` min / max (px) | 491.82 / 492 | 491.84 / 492 | 492 / 492 | 472.45 / 492 | 491.83 / 492 |
| `html.style.overflow` ever "hidden" | no | no | no | no | no |
| Curtain removed from DOM, after lift (ms) | 938 | - | - | 937 | 940 |
| Curtain in DOM / `data-preloader` at end | no / gone | display none / never set | display none / never set | no / gone | no / gone |

Slow 4G = DevTools preset values via CDP (latency 562.5 ms, 1.44 Mbps down, 675 kbps up). "Video never starts" = the mp4 request is held and never answered.

**Fix made during the check.** The first Slow 4G run lifted mid-video: `currentTime` 2.486 s of 5 s (2.514 s left), lift at 11392 ms. The stall timer was armed once on the first `playing` event (time left + 1.5 s), so buffering later ate into it. `VideoPreloader.tsx` now measures the stall from the last frame the video moved. After the fix the Slow 4G run lifts at 4.671 s, like the fresh run.

**Not met.** On reload the header nav first rises at 234 ms, not within 100 ms. The preloader is not the cause (flag never set, curtain display none from the first frame); it is the header's own `FadeIn` entrance (0.8 s, 0 to 120 ms delays) starting at first paint. Left as is: changing it is a design decision.
