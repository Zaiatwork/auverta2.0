import React from 'react'

export interface WordSegment {
  text: string
  className?: string
  underline?: React.ReactNode
}

export interface WordLine {
  segments: WordSegment[]
}

interface WordRevealProps {
  as?: 'h1' | 'h2' | 'h3'
  lines: WordLine[]
  className?: string
  ariaLabel: string
}

export function WordReveal({
  as: Tag = 'h2',
  lines,
  className = '',
  ariaLabel,
}: WordRevealProps) {
  return (
    <Tag aria-label={ariaLabel} className={`auverta-headline ${className}`}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.segments.map((seg, si) => {
            const words = seg.text.split(' ')
            return (
              <React.Fragment key={si}>
                {words.map((word, wi) => {
                  const isLastWordInSegment = wi === words.length - 1
                  // No space before a segment that starts with punctuation, e.g. "(faster), still"
                  const next = line.segments[si + 1]
                  const hasNextSegment = Boolean(next) && !/^[,.;:!?]/.test(next.text)
                  const needsSpace = !isLastWordInSegment || hasNextSegment
                  return (
                    <React.Fragment key={`${si}-${wi}`}>
                      <span
                        className={`relative inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] ${seg.className ?? ''}`}
                      >
                        <span data-word-reveal className="inline-block will-change-transform">
                          {word}
                        </span>
                        {isLastWordInSegment && seg.underline}
                      </span>
                      {needsSpace ? ' ' : null}
                    </React.Fragment>
                  )
                })}
              </React.Fragment>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}
