// Shown by Next.js while any page loads (root Suspense fallback), so a click never feels stuck.
// Rough shape of every page: header pill, big headline, intro text, a row of cards.
export default function Loading() {
  const block = 'rounded-2xl bg-lilac-2 motion-safe:animate-pulse'

  return (
    <div role="status" aria-live="polite" className="min-h-screen bg-paper px-[clamp(20px,5vw,72px)]">
      <span className="sr-only">Loading page…</span>

      <div aria-hidden="true" className="mx-auto max-w-[1280px]">
        {/* header pill */}
        <div className={`${block} mt-3 h-14 rounded-full`} />

        {/* headline + intro */}
        <div className="pt-[clamp(72px,12vw,160px)]">
          <div className={`${block} h-3 w-32 rounded-full`} />
          <div className={`${block} mt-6 h-[clamp(40px,6vw,84px)] w-[min(100%,720px)]`} />
          <div className={`${block} mt-3 h-[clamp(40px,6vw,84px)] w-[min(80%,520px)]`} />
          <div className={`${block} mt-8 h-4 w-[min(100%,560px)] rounded-full`} />
          <div className={`${block} mt-3 h-4 w-[min(90%,480px)] rounded-full`} />
          <div className={`${block} mt-10 h-12 w-44 rounded-full`} />
        </div>

        {/* cards */}
        <div className="mt-[clamp(56px,8vw,112px)] grid gap-5 pb-20 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`${block} aspect-[4/5] ${i > 0 ? 'max-sm:hidden' : ''} ${i > 1 ? 'max-lg:hidden' : ''}`} />
          ))}
        </div>
      </div>
    </div>
  )
}
