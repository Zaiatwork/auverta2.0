import type { CSSProperties } from 'react'

export interface ContactSheetItem {
  src: string
  alt: string
  title?: string
  subtitle?: string
  href?: string
}

export interface ContactSheetProps {
  items?: ContactSheetItem[]
  count?: number
  speed?: number
  rush?: number
  /** Camera fly-through: cards scattered in 3D rush past the camera. Ignores rush, size, edgeFade; blankArea keeps a clear circle in the centre. */
  perspective?: boolean
  spiral?: number
  blankArea?: number
  size?: number
  sizeVariance?: number
  aspect?: number
  radius?: number
  border?: number
  borderColor?: string
  rim?: number
  roll?: number
  develop?: number
  edgeFade?: number
  shadow?: number
  hoverSlow?: number
  catchOnHover?: boolean
  draggable?: boolean
  wheel?: boolean
  captions?: boolean
  backgroundColor?: string
  paused?: boolean
  dpr?: number
  ariaLabel?: string
  onOpen?: (item: ContactSheetItem, index: number) => void
  onClose?: () => void
  className?: string
  style?: CSSProperties
}

export interface ContactSheetHandle {
  /** hold: seconds the speed stays up before gliding back (default 0.09) */
  boost: (amount: number, hold?: number) => void
  open: (index?: number) => void
  close: () => void
}
