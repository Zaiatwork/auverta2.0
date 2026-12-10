'use client'

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  createDefaultPortraitItems,
  createEngineState,
  createImageEntries,
  hitTestSlots,
  MAX_CONTACT_COUNT,
  resyncSlotCount,
  stepAndDraw,
  type ContactEngineState,
  type EngineConfig,
} from './engine'
import type { ContactSheetHandle, ContactSheetItem, ContactSheetProps } from './types'

interface OpenedCaptionState {
  item: ContactSheetItem
  itemIndex: number
  topPx: number
}

function isLightBackgroundColor(bg: string): boolean {
  const s = (bg || '').trim().toLowerCase()
  if (!s || s === 'transparent') return false
  let r = 0
  let g = 0
  let b = 0
  if (s.startsWith('#')) {
    const hex = s.slice(1)
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16)
      g = parseInt(hex[1] + hex[1], 16)
      b = parseInt(hex[2] + hex[2], 16)
    } else if (hex.length >= 6) {
      r = parseInt(hex.slice(0, 2), 16)
      g = parseInt(hex.slice(2, 4), 16)
      b = parseInt(hex.slice(4, 6), 16)
    } else {
      return false
    }
  } else {
    const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
    if (!m) return false
    r = Number(m[1])
    g = Number(m[2])
    b = Number(m[3])
  }
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum > 0.55
}

const ContactSheet = forwardRef<ContactSheetHandle, ContactSheetProps>(function ContactSheet(
  {
    items,
    count = 18,
    speed = 0.1,
    rush = 0.35,
    perspective = false,
    spiral = 0,
    blankArea = 0.2,
    size = 0.17,
    sizeVariance = 0.25,
    aspect = 0.8,
    radius = 12,
    border = 0,
    borderColor = '#FFFFFF',
    rim = 0.12,
    roll = 0,
    develop = 0.85,
    edgeFade = 0.35,
    shadow = 0.5,
    hoverSlow = 0.6,
    catchOnHover = true,
    draggable = true,
    wheel = true,
    captions = true,
    backgroundColor = 'transparent',
    paused = false,
    dpr = 2,
    ariaLabel = 'Contact sheet. Hover to catch a photo, click to open it, drag to steer.',
    onOpen,
    onClose,
    className = '',
    style,
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<ContactEngineState | null>(null)
  const cfgRef = useRef<EngineConfig>({
    count,
    speed,
    rush,
    perspective,
    spiral,
    blankArea,
    size,
    sizeVariance,
    aspect,
    radius,
    border,
    borderColor,
    rim,
    roll,
    develop,
    edgeFade,
    shadow,
    hoverSlow,
    catchOnHover,
    backgroundColor,
    paused,
    reducedMotion: false,
  })

  const [localPaused, setLocalPaused] = useState(false)
  const [cursorPointer, setCursorPointer] = useState(false)
  const [openedCaption, setOpenedCaption] = useState<OpenedCaptionState | null>(null)
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const [resolvedDefaultItems, setResolvedDefaultItems] = useState<ContactSheetItem[] | null>(null)

  const onOpenRef = useRef(onOpen)
  const onCloseRef = useRef(onClose)
  onOpenRef.current = onOpen
  onCloseRef.current = onClose

  // Generate default 12 canvas portraits client-side when items are not provided
  useEffect(() => {
    if (items && items.length > 0) return
    const defaults = createDefaultPortraitItems()
    queueMicrotask(() => setResolvedDefaultItems(defaults))
  }, [items])

  const activeItems = useMemo(
    () => (items && items.length > 0 ? items : (resolvedDefaultItems ?? [])),
    [items, resolvedDefaultItems],
  )

  // Keep engine config synced without reallocating
  const effectivePaused = paused || localPaused
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    cfgRef.current.count = Math.min(MAX_CONTACT_COUNT, Math.max(1, count))
    cfgRef.current.speed = speed
    cfgRef.current.rush = rush
    cfgRef.current.perspective = perspective
    cfgRef.current.spiral = spiral
    cfgRef.current.blankArea = blankArea
    cfgRef.current.size = size
    cfgRef.current.sizeVariance = sizeVariance
    cfgRef.current.aspect = aspect
    cfgRef.current.radius = radius
    cfgRef.current.border = border
    cfgRef.current.borderColor = borderColor
    cfgRef.current.rim = rim
    cfgRef.current.roll = roll
    cfgRef.current.develop = develop
    cfgRef.current.edgeFade = edgeFade
    cfgRef.current.shadow = shadow
    cfgRef.current.hoverSlow = hoverSlow
    cfgRef.current.catchOnHover = catchOnHover
    cfgRef.current.backgroundColor = backgroundColor
    cfgRef.current.paused = effectivePaused
    cfgRef.current.reducedMotion = reduced

    if (stateRef.current) {
      resyncSlotCount(stateRef.current, cfgRef.current.count)
      // Render immediately when tweaking sliders while paused or reduced-motion
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (ctx) {
        stepAndDraw(ctx, stateRef.current, cfgRef.current, 0.001)
      }
    }
  }, [
    count,
    speed,
    rush,
    perspective,
    spiral,
    blankArea,
    size,
    sizeVariance,
    aspect,
    radius,
    border,
    borderColor,
    rim,
    roll,
    develop,
    edgeFade,
    shadow,
    hoverSlow,
    catchOnHover,
    backgroundColor,
    effectivePaused,
  ])

  // Track reduced-motion media preference live
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      cfgRef.current.reducedMotion = mq.matches
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Build / reload offscreen image & greyscale caches when activeItems change
  useEffect(() => {
    if (!activeItems.length) return
    const root = rootRef.current
    const rect = root?.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect?.width ?? 960))
    const h = Math.max(420, Math.round(rect?.height ?? 600))
    const minSide = Math.min(w, h)
    const maxDrawFrac = Math.max(
      0.7,
      cfgRef.current.size * 1.75 * (1 + cfgRef.current.sizeVariance),
    )
    const scaleCap = Math.min(
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      Math.max(1, dpr),
    )
    const maxCachedSide = Math.round(1.3 * maxDrawFrac * minSide * scaleCap)

    const { entries, cancel } = createImageEntries(
      activeItems,
      () => {
        // Draw immediately once first image decodes
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (ctx && stateRef.current) {
          stepAndDraw(ctx, stateRef.current, cfgRef.current, 0.001)
        }
      },
      maxCachedSide,
    )

    if (!stateRef.current) {
      stateRef.current = createEngineState(cfgRef.current.count, entries)
    } else {
      stateRef.current.entries = entries
      const len = entries.length
      stateRef.current.slots.forEach((s, i) => {
        s.itemIndex = i % len
      })
      stateRef.current.globalItemCursor = cfgRef.current.count % len
    }

    if (stateRef.current) {
      stateRef.current.width = w
      stateRef.current.height = h
      stateRef.current.dpr = scaleCap
    }

    return () => {
      cancel()
    }
  }, [activeItems, dpr])

  const openSlot = useCallback((slotIndex: number) => {
    const st = stateRef.current
    if (!st) return
    const slot = st.slots[slotIndex]
    if (!slot) return
    const item = st.entries[slot.itemIndex]?.item
    if (!item) return

    st.openSlot = slotIndex
    st.openProgress = Math.max(0.02, st.openProgress)
    st.focusedSlot = slotIndex

    const minSide = Math.min(st.width || 600, st.height || 480)
    const openHeight = minSide * 0.7
    const topPx = (st.height || 480) * 0.5 + openHeight * 0.5 + 16
    setOpenedCaption({ item, itemIndex: slot.itemIndex, topPx })
    setLiveAnnouncement([item.title, item.subtitle, item.alt].filter(Boolean).join(' — '))
    onOpenRef.current?.(item, slot.itemIndex)
  }, [])

  const closeOpen = useCallback(() => {
    const st = stateRef.current
    if (!st || st.openSlot < 0) return
    st.openSlot = -1
    setOpenedCaption(null)
    onCloseRef.current?.()
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      boost: (amount: number, hold = 0.09) => {
        const st = stateRef.current
        if (!st || !Number.isFinite(amount)) return
        if (cfgRef.current.reducedMotion || cfgRef.current.paused) return
        st.targetSpeedMultiplier = 1 + amount
        st.boostHoldTimer = hold
      },
      open: (index?: number) => {
        const st = stateRef.current
        if (!st) return
        const activeCount = Math.min(MAX_CONTACT_COUNT, Math.max(1, cfgRef.current.count))
        if (typeof index === 'number') {
          const match = st.slots
            .slice(0, activeCount)
            .find((s) => s.itemIndex === index && s.visible)
          openSlot(match ? match.slotIndex : index % activeCount)
          return
        }
        if (st.focusedSlot >= 0) {
          openSlot(st.focusedSlot)
          return
        }
        // Pick front-most visible slot
        for (let k = activeCount - 1; k >= 0; k--) {
          const idx = st.drawOrder[k]
          if (idx < activeCount && st.slots[idx]?.visible) {
            openSlot(idx)
            return
          }
        }
      },
      close: () => {
        closeOpen()
      },
    }),
    [openSlot, closeOpen],
  )

  // ResizeObserver + adaptive DPI scaling + IntersectionObserver + visibility rAF loop
  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let inView = true
    let tabVisible = !document.hidden
    let lastTime = performance.now()
    let activeDpr = Math.min(window.devicePixelRatio || 1, Math.max(1, dpr))
    let frameSamples = 0
    let frameTimeAccum = 0

    const syncCanvasSize = () => {
      const rect = root.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(420, Math.round(rect.height))

      canvas.width = Math.round(w * activeDpr)
      canvas.height = Math.round(h * activeDpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(activeDpr, 0, 0, activeDpr, 0, 0)

      if (stateRef.current) {
        stateRef.current.width = w
        stateRef.current.height = h
        stateRef.current.dpr = activeDpr
        stepAndDraw(ctx, stateRef.current, cfgRef.current, 0.001)
      }
    }

    syncCanvasSize()
    const ro = new ResizeObserver(syncCanvasSize)
    ro.observe(root)

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
        if (inView && tabVisible && !rafId) {
          lastTime = performance.now()
          rafId = window.requestAnimationFrame(loop)
        }
      },
      { threshold: 0.01 },
    )
    io.observe(root)

    const onVisibility = () => {
      tabVisible = !document.hidden
      if (inView && tabVisible && !rafId) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(loop)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    const loop = (now: number) => {
      if (!inView || !tabVisible) {
        rafId = 0
        return
      }
      const deltaMs = now - lastTime
      const dt = deltaMs / 1000
      lastTime = now

      if (stateRef.current) {
        stepAndDraw(ctx, stateRef.current, cfgRef.current, dt)
      }

      // Adaptive quality: check first 60 active frames; if average > 18ms, step dpr down by 0.25 (min 1)
      if (activeDpr > 1 && !cfgRef.current.paused && !cfgRef.current.reducedMotion && deltaMs < 120) {
        frameSamples++
        frameTimeAccum += deltaMs
        if (frameSamples >= 60) {
          const avgMs = frameTimeAccum / frameSamples
          frameSamples = 0
          frameTimeAccum = 0
          if (avgMs > 18) {
            activeDpr = Math.max(1, Math.round((activeDpr - 0.25) * 4) / 4)
            syncCanvasSize()
          }
        }
      }

      rafId = window.requestAnimationFrame(loop)
    }

    rafId = window.requestAnimationFrame(loop)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [dpr])

  // Non-passive wheel listener ONLY when wheel === true
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !wheel) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const st = stateRef.current
      if (!st) return
      st.boostVelocity += e.deltaY * 0.0028
    }

    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [wheel])

  // Pointer hover / drag / click tracking
  const dragRef = useRef<{
    active: boolean
    captured: boolean
    pointerId: number
    pointerType: string
    startX: number
    startY: number
    lastX: number
    lastY: number
    totalMove: number
    touchHorizontal: boolean | null
  }>({
    active: false,
    captured: false,
    pointerId: -1,
    pointerType: 'mouse',
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
    touchHorizontal: null,
  })

  const getLocalCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getLocalCoords(e.clientX, e.clientY)
    const st = stateRef.current
    if (!st) return

    st.pointerX = x
    st.pointerY = y

    dragRef.current = {
      active: true,
      captured: false,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      totalMove: 0,
      touchHorizontal: e.pointerType === 'touch' ? null : true,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current
    if (!st) return
    const { x, y } = getLocalCoords(e.clientX, e.clientY)
    st.isPointerOver = true
    st.pointerX = x
    st.pointerY = y

    const drag = dragRef.current
    if (drag.active && draggable && st.openSlot < 0) {
      const dx = x - drag.lastX
      const dy = y - drag.lastY
      drag.lastX = x
      drag.lastY = y
      drag.totalMove += Math.hypot(dx, dy)

      if (drag.pointerType === 'touch' && drag.touchHorizontal === null) {
        const netX = Math.abs(x - drag.startX)
        const netY = Math.abs(y - drag.startY)
        if (netX > 6 || netY > 6) {
          drag.touchHorizontal = netX > netY
          if (!drag.touchHorizontal) {
            drag.active = false
            return
          }
        } else {
          return
        }
      }

      if (!drag.captured && drag.totalMove > 5) {
        try {
          e.currentTarget.setPointerCapture(drag.pointerId)
          drag.captured = true
        } catch {
          // Ignore if synthetic event lacks pointer capture support
        }
        st.isDragging = true
        st.caughtSlot = -1
      }

      if (drag.captured) {
        const cx = st.width * 0.5
        const cy = st.height * 0.5
        const rx = x - cx
        const ry = y - cy
        const dist = Math.hypot(rx, ry) || 1
        const rHatX = rx / dist
        const rHatY = ry / dist
        const tHatX = -rHatY
        const tHatY = rHatX

        const radialMove = dx * rHatX + dy * rHatY
        const tangentialMove = dx * tHatX + dy * tHatY

        st.boostVelocity += radialMove * 0.0085
        st.rotVelocity += tangentialMove / Math.max(120, dist)
        return
      }
    }

    // Hover hit test
    if (st.openSlot >= 0) {
      setCursorPointer(true)
      return
    }
    const hit = hitTestSlots(st, cfgRef.current.count, x, y)
    st.caughtSlot = hit
    setCursorPointer(hit >= 0)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = stateRef.current
    const drag = dragRef.current
    const wasDrag = drag.captured || drag.totalMove > 6

    if (drag.captured) {
      try {
        e.currentTarget.releasePointerCapture(drag.pointerId)
      } catch {
        // Ignore
      }
    }
    drag.active = false
    drag.captured = false
    if (st) {
      st.isDragging = false
    }

    if (!st || wasDrag) return

    const { x, y } = getLocalCoords(e.clientX, e.clientY)
    if (st.openSlot >= 0) {
      closeOpen()
      return
    }
    const hit = hitTestSlots(st, cfgRef.current.count, x, y)
    if (hit >= 0) {
      openSlot(hit)
    }
  }

  const handlePointerLeave = () => {
    const st = stateRef.current
    if (!st) return
    st.isPointerOver = false
    if (!st.isDragging) {
      st.caughtSlot = -1
    }
    setCursorPointer(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const st = stateRef.current
    if (!st) return

    if (e.key === 'Escape' && st.openSlot >= 0) {
      e.preventDefault()
      closeOpen()
      return
    }

    if (e.key === ' ' && e.target === rootRef.current) {
      e.preventDefault()
      setLocalPaused((p) => !p)
      return
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const activeCount = Math.min(MAX_CONTACT_COUNT, Math.max(1, cfgRef.current.count))
      const visibleOrder: number[] = []
      for (let k = 0; k < activeCount; k++) {
        const idx = st.drawOrder[k]
        if (idx < activeCount && st.slots[idx]?.visible) visibleOrder.push(idx)
      }
      if (!visibleOrder.length) return

      const currentPos = visibleOrder.indexOf(st.focusedSlot)
      const nextPos =
        currentPos < 0
          ? visibleOrder.length - 1
          : e.key === 'ArrowRight'
            ? (currentPos + 1) % visibleOrder.length
            : (currentPos - 1 + visibleOrder.length) % visibleOrder.length

      const nextSlot = visibleOrder[nextPos]
      st.focusedSlot = nextSlot
      const item = st.entries[st.slots[nextSlot].itemIndex]?.item
      if (item) {
        setLiveAnnouncement([item.title, item.subtitle, item.alt].filter(Boolean).join(' — '))
      }
      if (st.openSlot >= 0) {
        openSlot(nextSlot)
      }
      return
    }

    if (e.key === 'Enter' && e.target === rootRef.current) {
      e.preventDefault()
      if (st.openSlot >= 0) {
        closeOpen()
        return
      }
      const activeCount = Math.min(MAX_CONTACT_COUNT, Math.max(1, cfgRef.current.count))
      if (st.focusedSlot >= 0) {
        openSlot(st.focusedSlot)
        return
      }
      for (let k = activeCount - 1; k >= 0; k--) {
        const idx = st.drawOrder[k]
        if (idx < activeCount && st.slots[idx]?.visible) {
          openSlot(idx)
          break
        }
      }
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget) && stateRef.current) {
      stateRef.current.focusedSlot = -1
    }
  }

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      style={{
        touchAction: draggable ? 'pan-y' : 'auto',
        ...style,
      }}
      className={`relative h-full min-h-[420px] w-full select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-lime ${className}`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        style={{ touchAction: draggable ? 'pan-y' : 'auto' }}
        className={`block h-full w-full ${cursorPointer ? 'cursor-pointer' : draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
      />

      {/* Caption under opened frame */}
      {captions && openedCaption && (() => {
        const lightBg = isLightBackgroundColor(backgroundColor)
        return (
          <div
            style={{ top: `${Math.round(openedCaption.topPx)}px` }}
            className="pointer-events-auto absolute inset-x-4 z-20 mx-auto flex max-w-[440px] flex-col items-center text-center transition-opacity duration-300"
          >
            {openedCaption.item.title && (
              <p
                className={`font-display text-xl font-extrabold tracking-[-0.03em] sm:text-2xl ${
                  lightBg ? 'text-night' : 'text-white'
                }`}
              >
                {openedCaption.item.title}
              </p>
            )}
            {openedCaption.item.subtitle && (
              <p
                className={`mt-1 font-mono text-[11px] uppercase tracking-[0.16em] ${
                  lightBg ? 'text-night/75' : 'text-white/75'
                }`}
              >
                {openedCaption.item.subtitle}
              </p>
            )}
            <div className="mt-3 flex items-center gap-4">
              {openedCaption.item.href && (
                <a
                  href={openedCaption.item.href}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-lime px-4 py-1 text-xs font-semibold text-night transition-transform hover:scale-[1.03]"
                >
                  <span>Open</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              )}
              <button
                type="button"
                onClick={closeOpen}
                className={`inline-flex min-h-[36px] items-center rounded-full border px-4 py-1 font-mono text-[11px] uppercase tracking-[0.14em] backdrop-blur-sm transition-colors ${
                  lightBg
                    ? 'border-night/25 bg-white/80 text-night hover:border-night/60'
                    : 'border-white/25 bg-black/50 text-white hover:border-white/60'
                }`}
              >
                Close (Esc)
              </button>
            </div>
          </div>
        )
      })()}

      {/* Visually hidden live announcement region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
    </div>
  )
})

export default ContactSheet
export { ContactSheet }
export type { ContactSheetHandle, ContactSheetItem, ContactSheetProps }
