import { PageShell } from '@/src/components/lp/PageShell'
import { Placeholder } from '@/src/components/lp/Placeholder'

interface PageStubProps {
  eyebrow: string
  title: string
  note: string
  /** kept for existing callers; every stub now uses the site's white base */
  tone?: 'violet' | 'ink' | 'soft'
}

/** Placeholder page for a route a later milestone builds out: site header and footer, flagged so it cannot pass as finished content. */
export function PageStub({ eyebrow, title, note }: PageStubProps) {
  return (
    <PageShell>
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)] px-[clamp(20px,5vw,72px)] pt-32 pb-20 text-center text-night">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">{eyebrow}</p>
        <h1 className="auverta-headline mt-5 max-w-[16ch] text-[clamp(44px,7vw,104px)]">{title}</h1>
        <div className="mt-8">
          <Placeholder>{note.replace(/ in milestone M\d\.?$/, '').replace(/\.$/, '')}</Placeholder>
        </div>
      </section>
    </PageShell>
  )
}
