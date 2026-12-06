import React from 'react'

interface LogoMarkProps {
  className?: string
  color?: string
  stroke?: string
}

/** Geometric Auverta N mark from the Figma SVG paths */
export function LogoMark({
  className = 'h-7 w-7',
  color = '#baff00',
  stroke = 'none',
}: LogoMarkProps) {
  const hasStroke = stroke !== 'none'
  return (
    <svg
      viewBox="0 0 36 31"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0.0014591 26.9916V1.09956C0.0014591 0.0696507 1.29103 -0.392786 1.94602 0.402254L24.1298 27.3475C24.938 28.3279 23.7112 29.6685 22.6623 28.9493L6.88548 18.1382C6.29176 17.7312 5.47338 17.9967 5.23122 18.675L2.13129 27.3621C1.717 28.5219 0 28.2243 0 26.9931L0.0014591 26.9916Z"
        fill={color}
        stroke={stroke}
        strokeWidth={hasStroke ? 1.1 : 0}
        strokeLinejoin="round"
        paintOrder="stroke"
        vectorEffect="non-scaling-stroke"
      />
      <path
        transform="translate(9 0.5)"
        d="M24.3922 2.0772L24.4855 27.9707C24.4899 29.0006 23.2003 29.4674 22.5439 28.6753L0.263791 1.80878C-0.547296 0.831391 0.67517 -0.513612 1.7255 0.201195L17.5402 10.9554C18.1354 11.3595 18.9523 11.0925 19.1916 10.4127L22.2609 1.71542C22.6708 0.554222 24.3878 0.844521 24.3922 2.0772Z"
        fill={color}
        stroke={stroke}
        strokeWidth={hasStroke ? 1.1 : 0}
        strokeLinejoin="round"
        paintOrder="stroke"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

interface LogoProps {
  markColor?: string
  markStroke?: string
  textColor?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Logo({
  markColor = 'var(--lime)',
  markStroke = 'none',
  textColor = '#ffffff',
  size = 'sm',
  className = '',
}: LogoProps) {
  const sizes = {
    sm: { mark: 'h-5 w-6', text: 'text-[17px]' },
    md: { mark: 'h-6 w-7', text: 'text-[20px]' },
    lg: { mark: 'h-10 w-12', text: 'text-[34px]' },
  }[size]

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span data-logo-mark className="inline-flex shrink-0 items-center justify-center">
        <LogoMark className={sizes.mark} color={markColor} stroke={markStroke} />
      </span>
      <span
        data-logo-wordmark
        className={`font-display font-extrabold tracking-[-0.04em] leading-none uppercase ${sizes.text}`}
        style={{ color: textColor }}
      >
        AUVERTA
      </span>
    </span>
  )
}
