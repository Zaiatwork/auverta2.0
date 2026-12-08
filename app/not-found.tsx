import type { Metadata } from 'next'
import { PageShell } from '@/src/components/lp/PageShell'
import { ConnectButton } from '@/src/components/ui/ConnectButton'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <PageShell>
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-paper bg-[radial-gradient(ellipse_at_50%_40%,rgba(238,235,246,0.95),transparent_62%)] px-[clamp(20px,5vw,72px)] pt-32 pb-20 text-center text-night">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">404</p>
        <h1 className="auverta-headline mt-5 text-[clamp(44px,7vw,104px)]">
          Oops, this page <span className="text-violet">(wandered)</span> off.
        </h1>
        <p className="mt-6 max-w-[40ch] text-base leading-[1.6] text-night/75 md:text-lg">Let&rsquo;s get you back on track.</p>
        <div className="mt-8">
          <ConnectButton href="/" size="md">Take me home</ConnectButton>
        </div>
      </section>
    </PageShell>
  )
}
