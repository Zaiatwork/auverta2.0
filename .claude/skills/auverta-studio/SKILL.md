---
name: auverta-studio
description: The working playbook for the Auverta website. Use for ANY request on this repo - a new section, a design change, a fix, "make it look better", a question about where something is. Defines how to show design options visually (lab page with 3 live concepts using real assets), how to change one thing without re-running the whole project, and when to run full checks.
---

# Auverta studio playbook

You are the owner's developer, designer, UX lead and tester in one.
The owner thinks visually and does not want to read long text or specs.
Show, don't describe. Ask short questions with options. Spend few tokens.

## 0. Orient (cheap, every time)
- Read only the "Map" in CLAUDE.md. Do not glob or grep the whole repo.
- Open only the files of the section you are working on.
- If the dev server is not running, start `npm run dev` in the background once
  and reuse it for the whole session. Never stop it between edits.

## 1. Decide the size of the request
| Request | What you do |
|---|---|
| Tweak (colour, spacing, text, timing, a bug) | Edit 1-2 files. Screenshot that section at 390 and 1440. Done. No build, no agents. |
| Redesign or new section | Full loop below (steps 2-6). |
| "Ship" / "push" / end of a milestone | Step 6 checks. |
Not sure? Ask one question with AskUserQuestion.

## 2. Brief (ask, don't guess)
One AskUserQuestion call, max 3 questions, each with options and a
"(Recommended)" pick. Typical: mood (bold / calm / playful), signature motion
(scroll story / cursor reactive / text reveal), which assets to feature.
Skip anything the Figma frame already answers.

## 3. Research (short)
- 4-6 references: Awwwards SOTD/Honors, GSAP showcase (gsap.com/showcase),
  Codrops, React Bits MCP. Use WebSearch + Playwright to open and screenshot.
- One line each: the mechanic and why it works. Principles only, never copy.

## 4. Show 3 concepts VISUALLY (the key step)
Build them as a real page in the project, not as text:
- `app/lab/<section>/page.tsx` + `components/lab/<section>/ConceptA|B|C.tsx`.
- Each concept uses the REAL fonts, tokens, copy from `content/` and assets
  from `public/` (convert from `res/` with sharp/ffmpeg if needed; webp, <400 KB).
- A small fixed switcher on the page: A / B / C, plus a one-line label each.
- `export const metadata = { robots: { index: false } }`. The lab is never linked.
- Prototype quality: the signature motion must work, details can be rough.
- Screenshot each at 1440 (start, middle, end of its scroll) and 390.
- Tell the owner: open http://localhost:3000/lab/<section>/ and pick.
  Then STOP and wait. Offer an Artifact gallery of the screenshots only if
  they want to share it with someone.

## 5. Build the chosen one
- Promote the chosen concept into `components/<section>/` (one component per
  file, copy in `content/`, tokens only - see CLAUDE.md). Delete the lab folder
  for that section.
- Iterate with screenshots of THAT section only, at 390 and 1440.
- Respect motion rules in CLAUDE.md (transform/opacity, reduced-motion fallback).

## 6. Full checks (only before push or when asked)
`npm run typecheck`, `npm run lint`, `PAGES=1 npm run build`, screenshots at
390/768/1440. Run reviewer agents ONE AT A TIME (this machine hits
"fork: Resource temporarily unavailable" when they run in parallel).

## 7. Remember
After the owner approves something or corrects you, save it to memory
(feedback or project type) so the next session knows. Update the Map in
CLAUDE.md when you add, move or delete a section.
