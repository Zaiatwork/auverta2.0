'use client'

import type { ReactNode } from 'react'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export interface PhotoCardProps {
  imageUrl: string
  alt: string
  indexLabel?: string
  title?: string
  meta?: string
  aspectClass?: string
  surface?: 'light' | 'dark'
  scrim?: 'none' | 'subtle' | 'strong'
  active?: boolean
  className?: string
  overlay?: ReactNode
}

/**
 * Shared Premotio-inspired full-bleed photographic card with hairline border
 * and quiet editorial caption strip.
 */
export function PhotoCard({
  imageUrl,
  alt,
  indexLabel,
  title,
  meta,
  aspectClass = 'aspect-[4/5]',
  surface = 'light',
  scrim = 'subtle',
  active = false,
  className = '',
  overlay,
}: PhotoCardProps) {
  const isDark = surface === 'dark'
  const borderClass = active
    ? isDark
      ? 'border-lime/65 ring-1 ring-lime/30'
      : 'border-violet ring-1 ring-violet/30'
    : isDark
      ? 'border-white/14'
      : 'border-night/10'

  return (
    <div className={`group flex flex-col ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-[20px] border transition-colors duration-300 auverta-card-shadow ${borderClass} ${aspectClass} ${
          isDark ? 'bg-night' : 'bg-lilac/40'
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${BASE}${imageUrl}`}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {scrim !== 'none' && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${
              scrim === 'strong'
                ? 'bg-gradient-to-t from-night/90 via-night/45 to-night/15'
                : 'bg-gradient-to-t from-night/55 via-transparent to-transparent'
            }`}
          />
        )}

        {overlay}
      </div>

      {(indexLabel || title || meta) && (
        <div
          className={`mt-3 flex items-baseline justify-between gap-3 border-t pt-2.5 ${
            isDark ? 'border-white/12 text-white' : 'border-night/10 text-night'
          }`}
        >
          <div className="flex min-w-0 items-baseline gap-2">
            {indexLabel && (
              <span
                className={`shrink-0 font-mono text-[11px] tabular-nums ${
                  isDark ? 'text-lime' : 'text-violet'
                }`}
              >
                {indexLabel}
              </span>
            )}
            {title && (
              <span className="truncate text-sm font-semibold tracking-tight">{title}</span>
            )}
          </div>
          {meta && (
            <span
              className={`shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] ${
                isDark ? 'text-white/55' : 'text-night/55'
              }`}
            >
              {meta}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
