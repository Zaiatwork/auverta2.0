# Placeholders

Every unknown fact on the site shows a visible placeholder flag (dashed outline) and is listed here. Nothing is invented: no clients, stats, testimonials or prices.

| Where | What is missing | Needed from owner |
|-------|-----------------|-------------------|
| Home, FAQ (`content/faq.ts`, `HOME_FAQ`) | Owner copy in. Q3 (timelines) has no real range yet | Optional: a real timeline range |
| Home, portfolio gallery (`content/portfolio.ts`) | 6 draft projects: client, outcome and summary are placeholders | Verified case studies with permission |
| `/work/<slug>` (`content/work.ts`) | 5 draft projects: client is "Client (placeholder)", description says "Case study in progress" | Final case studies |
| `/about` team (`content/about.ts`) | 4 people: photo, name, role | Real team members with permission and photos |
| Site email (`content/site.ts`) | `hello@auverta.studio` not confirmed | Confirmed public email |
| `/lp/*`, `/services/<service>`, `/services/<service>/<case>` (`content/offers.ts`) | 15 case studies: client name, year, industry, challenge, approach steps, 3 results each; every price (`From $—`); service FAQ answers are general, no timelines or numbers | Real case studies with permission, prices, approved copy |
| `/services/<service>` Super Power pages | Happy client block: photo, quote, name, role, company | A real testimonial with permission |
| `/services/graphic-design-video`, `/services/creative-design` | Whole page is a flagged stub (no offer content yet) | Service copy |
| `/work`, `/start/*`, `/pricing`, `/method`, `/studio`, `/journal`, `/faq`, `/contact`, `/privacy`, `/terms` | Whole pages are flagged stubs | Content as each page is built |
| Contact form (`components/contact/ContactForm.tsx`) | No backend: Send opens the visitor's email app (note under the form; remove `CONTACT.mailtoNote` once connected) | A form endpoint |
