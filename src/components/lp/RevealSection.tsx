'use client'

import { useRef, type ReactNode } from 'react'
import { useWordReveal } from '@/src/hooks/useWordReveal'

// Section wrapper that runs the site's one reveal: headline words mask up, [data-body-reveal] fades up.
export function RevealSection({
  id,
  className = '',
  children,
}: {
  id?: string
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  useWordReveal(ref)
  return (
    <section id={id} ref={ref} className={className}>
      {children}
    </section>
  )
}
