import type { ReactNode } from 'react'

export interface ScrollPortalScene {
  id?: string
  label?: string
  background: string
  content?: ReactNode
  radius?: number
  accent?: string
}

export interface ScrollPortalHandle {
  setProgress: (p: number) => void
  setEnter: (e: number) => void
  setExit: (x: number) => void
}

export interface ScrollPortalProps {
  id?: string
  scenes?: ScrollPortalScene[]
  frameDepth?: number
  perspective?: number
  scrollLength?: number
  frameRadius?: number
  frameBorder?: number
  scrub?: number
  hold?: number
  dim?: number
  dimColor?: string
  accent?: string
  mobileBreakpoint?: number
  onSceneChange?: (index: number) => void
  onRequestSceneScroll?: (index: number) => void
  className?: string
  controlled?: boolean
}
