import type { ReactNode } from 'react'
import Header from '@/src/components/sections/Header'
import FooterSection from '@/src/components/sections/FooterSection'

// Shared chrome for landing, service and case-study pages (same header and footer as home).
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <FooterSection />
    </>
  )
}
