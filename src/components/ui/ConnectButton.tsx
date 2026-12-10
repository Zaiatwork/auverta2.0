'use client'

import Link from 'next/link'
import React from 'react'

interface ConnectButtonProps {
  href?: string
  children?: React.ReactNode
  variant?: 'pink' | 'white' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showArrow?: boolean
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  'data-tour-target'?: string
  ariaLabel?: string
}

export function ConnectButton({
  href = 'mailto:hello@auverta.studio?subject=Hello%20Auverta',
  children = "Let's Connect",
  variant = 'pink',
  size = 'md',
  className = '',
  showArrow = true,
  onClick,
  ariaLabel,
  ...rest
}: ConnectButtonProps) {
  const variantClasses = {
    white: 'bg-white text-night shadow-[0_18px_44px_rgba(19,13,42,0.22)] hover:shadow-[0_16px_38px_rgba(186,255,0,0.4)]',
    pink: 'bg-pink text-night shadow-[0_10px_26px_rgba(255,63,164,0.24)] hover:shadow-[0_14px_34px_rgba(186,255,0,0.42)]',
    dark: 'bg-pink shadow-[0_10px_26px_rgba(255,63,164,0.24)] hover:shadow-[0_14px_34px_rgba(186,255,0,0.42)]',
  }[variant]
  // Nav on dark: pink with a white label that turns night as the lime fill rises
  const labelColor =
    variant === 'dark'
      ? 'text-paper transition-colors duration-300 group-hover:text-night group-focus-visible:text-night'
      : 'text-night'

  const sizeClasses = {
    sm: 'min-h-[40px] px-5 py-2 text-sm',
    md: 'min-h-[48px] px-7 py-3.5 text-sm',
    lg: 'min-h-[52px] px-7 py-3.5 text-base',
  }[size]

  const isInternalRoute =
    href.startsWith('/') && !href.startsWith('//')

  const innerContent = (
    <>
      {/* Liquid brand-lime paint fill rising smoothly from the bottom edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-0 overflow-hidden rounded-full"
      >
        <span className="absolute inset-x-[-14%] -bottom-2 flex h-[175%] translate-y-[104%] flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:translate-y-[4%] group-focus-visible:translate-y-[4%] motion-reduce:transition-none">
          <svg
            viewBox="0 0 240 28"
            preserveAspectRatio="none"
            className="h-6 w-[112%] shrink-0 text-lime transition-transform duration-700 ease-out group-hover:-translate-x-3 motion-reduce:transition-none"
          >
            <path
              d="M0 16 C 35 2, 70 28, 120 14 C 170 0, 205 26, 240 12 L 240 28 L 0 28 Z"
              fill="currentColor"
            />
          </svg>
          <span className="flex-1 bg-lime" />
        </span>
      </span>

      <span className={`relative z-10 inline-flex items-center gap-2.5 ${labelColor}`}>
        <span>{children}</span>
        {showArrow && (
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
          >
            &rarr;
          </span>
        )}
      </span>
    </>
  )

  const sharedClasses = `group relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden whitespace-nowrap rounded-full font-semibold transition-all duration-300 ease-out hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime ${variantClasses} ${sizeClasses} ${className}`

  if (isInternalRoute) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        className={sharedClasses}
        {...rest}
      >
        {innerContent}
      </Link>
    )
  }

  return (
    <a
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className={sharedClasses}
      {...rest}
    >
      {innerContent}
    </a>
  )
}
