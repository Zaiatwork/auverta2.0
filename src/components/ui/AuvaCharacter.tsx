import React, { useId } from 'react'
import type { AuvaMood } from '@/src/lib/auvaTour'

interface AuvaCharacterProps {
  mood?: AuvaMood
  size?: number
  eyeOffset?: { x: number; y: number }
  className?: string
}

/**
 * Auva character: violet squircle with wavy bottom edge and lime (#baff00) drip base.
 * Supports five distinct moods: happy, excited, surprised, thinking, sleepy.
 */
export function AuvaCharacter({
  mood = 'happy',
  size = 120,
  eyeOffset = { x: 0, y: 0 },
  className = '',
}: AuvaCharacterProps) {
  const uid = useId().replace(/:/g, '')
  const gradId = `auva-body-${uid}`
  const glowId = `auva-glow-${uid}`

  const ex = Math.max(-4, Math.min(4, eyeOffset.x))
  const ey = Math.max(-4, Math.min(4, eyeOffset.y))

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-12 -12 436 408"
      width={size}
      height={Math.round((size * 408) / 436)}
      className={`block select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="367" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8F55FF" />
          <stop offset="0.4" stopColor="#6B28FB" />
          <stop offset="0.82" stopColor="#5A1CFF" />
          <stop offset="1" stopColor="#4510D6" />
        </linearGradient>
        <radialGradient id={glowId} cx="206" cy="24" r="210" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#C4A1FF" stopOpacity="0.45" />
          <stop offset="1" stopColor="#5A1CFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Lime drip base along the wavy bottom edge */}
      <path
        d="M52 325 C72 325 84 345 102 346 C122 347 128 380 156 382 C180 383 188 358 210 358 C236 358 248 378 272 376 C294 374 302 342 322 332 C342 322 356 336 376 326 L360 302 L60 302 Z"
        fill="#baff00"
      />

      {/* Violet squircle body with wavy bottom edge */}
      <path
        d="M143.5 366.7 C131.8 365.0 119.7 353.9 106.8 333.3 C96.3 316.5 89.1 312.6 78.6 317.8 C76.0 319.1 75.3 319.6 69.6 324.1 C52.2 337.9 39.9 340.3 26.4 332.6 C12.8 324.8 6.1 308.7 3.0 276.7 C2.9 275.3 2.6 272.7 2.4 270.9 C2.2 269.1 2.0 266.9 2.0 266.0 C2.0 265.1 1.8 262.4 1.5 260.0 C1.2 257.4 1.0 253.9 1.0 251.5 C1.0 249.1 0.8 245.6 0.5 243.0 C0.1 239.0 0.0 236.9 0.0 220.0 C0.0 203.1 0.1 201.0 0.5 197.0 C1.0 192.8 1.0 190.8 1.0 153.5 C1.0 116.2 1.0 114.2 1.5 110.0 C1.8 107.4 2.0 104.0 2.0 101.5 C2.0 99.2 2.2 95.9 2.4 94.1 C2.6 92.3 2.9 89.2 3.0 87.1 C3.2 83.2 3.6 79.4 4.7 71.2 C8.7 39.5 20.3 24.0 40.0 24.0 C51.3 24.0 58.2 27.4 72.7 40.2 C86.0 51.9 93.2 51.1 105.6 36.4 C111.2 29.7 117.8 23.9 124.8 19.7 C140.0 10.4 168.6 2.3 190.9 1.0 C193.1 0.9 196.3 0.6 198.1 0.4 C202.9 -0.2 211.5 -0.1 216.9 0.5 C219.2 0.8 221.7 1.0 222.5 1.0 C239.6 1.0 273.3 10.6 288.2 19.7 C295.2 23.9 301.8 29.7 307.4 36.4 C321.0 52.5 327.3 52.4 346.0 35.5 C365.7 17.7 390.3 20.4 400.4 41.4 C404.4 49.7 406.5 58.2 408.5 75.0 C408.8 77.4 409.2 80.6 409.4 82.1 C409.6 83.6 409.9 87.0 410.0 89.5 C410.1 92.0 410.4 95.5 410.6 97.1 C410.9 99.7 411.0 107.0 411.0 144.9 C411.0 187.8 411.0 189.8 411.5 194.0 C411.9 197.7 412.0 200.1 412.0 210.0 C412.0 219.9 411.9 222.3 411.5 226.0 C411.2 228.9 411.0 232.1 411.0 235.5 C411.0 238.9 410.8 242.1 410.5 245.0 C410.2 247.6 410.0 251.1 410.0 253.5 C410.0 255.9 409.8 259.4 409.5 262.0 C409.2 264.4 409.0 267.8 409.0 269.5 C409.0 271.2 408.8 274.1 408.6 275.9 C408.4 277.7 408.1 280.5 408.0 282.1 C406.5 299.9 402.7 311.0 395.1 319.4 C393.6 321.0 391.4 323.5 390.2 324.9 C381.9 334.6 369.6 335.2 354.5 326.6 C352.3 325.4 349.9 323.7 341.0 316.9 C330.1 308.6 322.3 310.2 314.8 322.1 C311.2 327.6 308.2 332.1 306.6 334.2 C288.9 357.1 260.4 363.3 229.5 351.0 C214.8 345.1 207.1 345.8 196.0 353.8 C188.6 359.2 187.3 360.1 184.8 361.6 C176.2 366.8 175.9 366.8 158.9 366.9 C151.2 366.9 144.2 366.9 143.5 366.7 Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M143.5 366.7 C131.8 365.0 119.7 353.9 106.8 333.3 C96.3 316.5 89.1 312.6 78.6 317.8 C76.0 319.1 75.3 319.6 69.6 324.1 C52.2 337.9 39.9 340.3 26.4 332.6 C12.8 324.8 6.1 308.7 3.0 276.7 C2.9 275.3 2.6 272.7 2.4 270.9 C2.2 269.1 2.0 266.9 2.0 266.0 C2.0 265.1 1.8 262.4 1.5 260.0 C1.2 257.4 1.0 253.9 1.0 251.5 C1.0 249.1 0.8 245.6 0.5 243.0 C0.1 239.0 0.0 236.9 0.0 220.0 C0.0 203.1 0.1 201.0 0.5 197.0 C1.0 192.8 1.0 190.8 1.0 153.5 C1.0 116.2 1.0 114.2 1.5 110.0 C1.8 107.4 2.0 104.0 2.0 101.5 C2.0 99.2 2.2 95.9 2.4 94.1 C2.6 92.3 2.9 89.2 3.0 87.1 C3.2 83.2 3.6 79.4 4.7 71.2 C8.7 39.5 20.3 24.0 40.0 24.0 C51.3 24.0 58.2 27.4 72.7 40.2 C86.0 51.9 93.2 51.1 105.6 36.4 C111.2 29.7 117.8 23.9 124.8 19.7 C140.0 10.4 168.6 2.3 190.9 1.0 C193.1 0.9 196.3 0.6 198.1 0.4 C202.9 -0.2 211.5 -0.1 216.9 0.5 C219.2 0.8 221.7 1.0 222.5 1.0 C239.6 1.0 273.3 10.6 288.2 19.7 C295.2 23.9 301.8 29.7 307.4 36.4 C321.0 52.5 327.3 52.4 346.0 35.5 C365.7 17.7 390.3 20.4 400.4 41.4 C404.4 49.7 406.5 58.2 408.5 75.0 C408.8 77.4 409.2 80.6 409.4 82.1 C409.6 83.6 409.9 87.0 410.0 89.5 C410.1 92.0 410.4 95.5 410.6 97.1 C410.9 99.7 411.0 107.0 411.0 144.9 C411.0 187.8 411.0 189.8 411.5 194.0 C411.9 197.7 412.0 200.1 412.0 210.0 C412.0 219.9 411.9 222.3 411.5 226.0 C411.2 228.9 411.0 232.1 411.0 235.5 C411.0 238.9 410.8 242.1 410.5 245.0 C410.2 247.6 410.0 251.1 410.0 253.5 C410.0 255.9 409.8 259.4 409.5 262.0 C409.2 264.4 409.0 267.8 409.0 269.5 C409.0 271.2 408.8 274.1 408.6 275.9 C408.4 277.7 408.1 280.5 408.0 282.1 C406.5 299.9 402.7 311.0 395.1 319.4 C393.6 321.0 391.4 323.5 390.2 324.9 C381.9 334.6 369.6 335.2 354.5 326.6 C352.3 325.4 349.9 323.7 341.0 316.9 C330.1 308.6 322.3 310.2 314.8 322.1 C311.2 327.6 308.2 332.1 306.6 334.2 C288.9 357.1 260.4 363.3 229.5 351.0 C214.8 345.1 207.1 345.8 196.0 353.8 C188.6 359.2 187.3 360.1 184.8 361.6 C176.2 366.8 175.9 366.8 158.9 366.9 C151.2 366.9 144.2 366.9 143.5 366.7 Z"
        fill={`url(#${glowId})`}
      />

      {/* Face expression */}
      <g transform={`translate(${ex * 2.5}, ${ey * 2.5})`}>
        {mood === 'happy' && (
          <>
            <path
              d="M79 161 A28 26 0 0 1 135 161"
              fill="none"
              stroke="#FAF9FC"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M277 161 A28 26 0 0 1 333 161"
              fill="none"
              stroke="#FAF9FC"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M174 190 Q206 222 238 190"
              fill="none"
              stroke="#baff00"
              strokeWidth="15"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === 'excited' && (
          <>
            {/* Star eyes */}
            <path
              d="M107 120 L115 144 L140 144 L120 158 L127 182 L107 168 L87 182 L94 158 L74 144 L99 144 Z"
              fill="#baff00"
            />
            <path
              d="M305 120 L313 144 L338 144 L318 158 L325 182 L305 168 L285 182 L292 158 L272 144 L297 144 Z"
              fill="#baff00"
            />
            {/* Open smile */}
            <path
              d="M168 188 Q206 238 244 188 Z"
              fill="#130d2a"
              stroke="#baff00"
              strokeWidth="10"
              strokeLinejoin="round"
            />
          </>
        )}

        {mood === 'surprised' && (
          <>
            <circle cx="107" cy="152" r="22" fill="#FAF9FC" />
            <circle cx={107 + ex * 1.2} cy={152 + ey * 1.2} r="9" fill="#130d2a" />
            <circle cx="305" cy="152" r="22" fill="#FAF9FC" />
            <circle cx={305 + ex * 1.2} cy={152 + ey * 1.2} r="9" fill="#130d2a" />
            {/* Small O mouth */}
            <ellipse
              cx="206"
              cy="204"
              rx="18"
              ry="22"
              fill="#130d2a"
              stroke="#baff00"
              strokeWidth="10"
            />
          </>
        )}

        {mood === 'thinking' && (
          <>
            {/* One dash eye */}
            <path
              d="M80 156 L132 150"
              fill="none"
              stroke="#FAF9FC"
              strokeWidth="18"
              strokeLinecap="round"
            />
            {/* One dot eye */}
            <circle cx="304" cy="154" r="16" fill="#FAF9FC" />
            {/* Small thoughtful mouth */}
            <path
              d="M184 198 Q206 190 228 198"
              fill="none"
              stroke="#baff00"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Small question mark */}
            <path
              d="M352 74 C352 60 374 58 374 73 C374 82 363 85 363 94"
              fill="none"
              stroke="#baff00"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="363" cy="110" r="5.5" fill="#baff00" />
          </>
        )}

        {mood === 'sleepy' && (
          <>
            {/* Closed eyes */}
            <path
              d="M79 158 Q107 174 135 158"
              fill="none"
              stroke="#FAF9FC"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M277 158 Q305 174 333 158"
              fill="none"
              stroke="#FAF9FC"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Relaxed mouth */}
            <path
              d="M188 198 Q206 206 224 198"
              fill="none"
              stroke="#baff00"
              strokeWidth="13"
              strokeLinecap="round"
            />
            {/* Floating Z */}
            <path
              d="M342 66 L374 66 L342 98 L376 98"
              fill="none"
              stroke="#baff00"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </g>
    </svg>
  )
}
