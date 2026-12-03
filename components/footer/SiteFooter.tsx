import Link from 'next/link'
import { FOOTER_NAV, SITE } from '@/content/site'
import FooterWordmark from './FooterWordmark'

// Type, padding and gaps follow premotio's footer (design-spec/footer.json): 15px muted titles, 16px links,
// 32 / 44 / 52px tagline, 48-64px rhythm. Colours stay ours (night instead of black, white/60 for their #98989d).
export default function SiteFooter() {
  const col = 'mt-footer-list flex flex-col gap-s1 text-link font-medium'
  const head = 'text-nav font-medium text-white/60'
  return (
    <footer className="overflow-clip bg-night px-layout pt-footer-t text-white">
      <div className="rise mx-auto grid max-w-content grid-cols-2 gap-x-s3 gap-y-footer-gap md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <p className="col-span-2 max-w-[16ch] text-statement font-medium md:col-span-1">{SITE.promise}</p>

        <nav aria-label="Footer">
          <span className={head}>Navigate</span>
          <ul className={col}>
            {FOOTER_NAV.slice(0, 5).map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-lime">{n.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <span className={head}>Socials</span>
          <ul className={col}>
            {SITE.social.map((s) => (
              <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-lime">{s.label} ↗</a></li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-1">
          <span className={head}>Say hello</span>
          <a href={`mailto:${SITE.email}`} className="mt-footer-list block text-link font-medium hover:text-lime">{SITE.email}</a>
        </div>
      </div>

      <FooterWordmark>
        <div className="bg-night px-layout py-footer-b">
          <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-s2 text-nav font-medium text-white/60">
            <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
            <div className="flex gap-s3">
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
              <Link href="/terms" className="hover:text-white">Terms</Link>
            </div>
          </div>
        </div>
      </FooterWordmark>
    </footer>
  )
}
