'use client'

export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-paper px-[clamp(20px,5vw,72px)] pt-32 pb-20 text-center text-night">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/60">Something broke</p>
      <h1 className="auverta-headline mt-5 text-[clamp(44px,7vw,104px)]">Try that again.</h1>
      <p className="mt-6 max-w-[40ch] text-base leading-[1.6] text-night/75 md:text-lg">The page hit an error. Nothing you did caused it.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 min-h-[48px] rounded-full bg-pink px-7 text-sm font-semibold text-night transition-colors hover:bg-lime"
      >
        Retry
      </button>
    </section>
  )
}
