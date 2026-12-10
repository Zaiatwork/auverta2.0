import type { ContactSheetItem } from './types'

export const MAX_CONTACT_COUNT = 96

// Perspective mode camera
const PERSP_NEAR = 60
const PERSP_FAR = 1600
const PERSP_FOCAL = 300
/** world x/y as a fraction of the screen, ±1.2 like the demo */
const worldSpread = () => (Math.random() * 2 - 1) * 1.2

export interface EngineConfig {
  count: number
  speed: number
  rush: number
  perspective: boolean
  spiral: number
  blankArea: number
  size: number
  sizeVariance: number
  aspect: number
  radius: number
  border: number
  borderColor: string
  rim: number
  roll: number
  develop: number
  edgeFade: number
  shadow: number
  hoverSlow: number
  catchOnHover: boolean
  backgroundColor: string
  paused: boolean
  reducedMotion: boolean
}

export interface ImageEntry {
  item: ContactSheetItem
  colorCanvas: HTMLCanvasElement | null
  grayCanvas: HTMLCanvasElement | null
  natW: number
  natH: number
  ready: boolean
  failed: boolean
}

export interface PhotoSlot {
  slotIndex: number
  t: number
  angle: number
  sizeSeed: number
  rollSeed: number
  /** perspective mode world position, re-rolled each time the card restarts far away */
  wx: number
  wy: number
  itemIndex: number
  catchProgress: number
  openProgress: number
  cx: number
  cy: number
  w: number
  h: number
  rollRad: number
  alpha: number
  visible: boolean
}

export interface OpenedCaptionRect {
  x: number
  y: number
  w: number
  h: number
  itemIndex: number
  opacity: number
}

export interface ContactEngineState {
  width: number
  height: number
  dpr: number
  shadowSprite: HTMLCanvasElement | null
  slots: PhotoSlot[]
  drawOrder: number[]
  entries: ImageEntry[]
  globalItemCursor: number
  boostVelocity: number
  speedMultiplier: number
  targetSpeedMultiplier: number
  boostHoldTimer: number
  rotVelocity: number
  dragRotation: number
  isPointerOver: boolean
  isDragging: boolean
  pointerX: number
  pointerY: number
  caughtSlot: number
  focusedSlot: number
  openSlot: number
  openProgress: number
  captionRect: OpenedCaptionRect
}

const VEIL_STEPS = 20
const VEIL_FILLS = Array.from(
  { length: VEIL_STEPS + 1 },
  (_, i) => `rgba(12, 10, 18, ${((i / VEIL_STEPS) * 0.45).toFixed(3)})`,
)

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = edge1 - edge0
  if (Math.abs(denom) < 1e-6) return x >= edge1 ? 1 : 0
  const t = clamp((x - edge0) / denom, 0, 1)
  return t * t * (3 - 2 * t)
}

function unitHash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function easeOutCubic(x: number): number {
  const t = 1 - clamp(x, 0, 1)
  return 1 - t * t * t
}

export function createDefaultPortraitItems(): ContactSheetItem[] {
  const specs = [
    { bg: '#130d2a', accent: '#5a1cff', glow: '#baff00', title: 'Violet Study 01', subtitle: 'Brand Portrait' },
    { bg: '#5a1cff', accent: '#baff00', glow: '#ff3fa4', title: 'Lime Silhouette', subtitle: 'Creative Direction' },
    { bg: '#ff3fa4', accent: '#130d2a', glow: '#baff00', title: 'Magenta Frame', subtitle: 'Editorial Print' },
    { bg: '#130d2a', accent: '#baff00', glow: '#5a1cff', title: 'Night Contrast', subtitle: 'Darkroom Series' },
    { bg: '#5a1cff', accent: '#ff3fa4', glow: '#ffffff', title: 'Kinetic Aura', subtitle: 'Motion Study' },
    { bg: '#baff00', accent: '#130d2a', glow: '#5a1cff', title: 'Acid Exposure', subtitle: 'Visual Identity' },
    { bg: '#130d2a', accent: '#ff3fa4', glow: '#baff00', title: 'Nocturne 07', subtitle: 'Campaign Proof' },
    { bg: '#ff3fa4', accent: '#5a1cff', glow: '#130d2a', title: 'Rose Halftone', subtitle: 'Art Direction' },
    { bg: '#5a1cff', accent: '#130d2a', glow: '#baff00', title: 'Depth Field', subtitle: 'Studio Archive' },
    { bg: '#baff00', accent: '#5a1cff', glow: '#130d2a', title: 'Prism Profile', subtitle: 'Digital Home' },
    { bg: '#130d2a', accent: '#5a1cff', glow: '#ff3fa4', title: 'Shadow Form', subtitle: 'Silver Gelatin' },
    { bg: '#ff3fa4', accent: '#baff00', glow: '#130d2a', title: 'Pulse Portrait', subtitle: 'Growth Story' },
  ]

  if (typeof document === 'undefined') {
    return specs.map((s) => ({
      src: '',
      alt: `${s.title} — ${s.subtitle}`,
      title: s.title,
      subtitle: s.subtitle,
    }))
  }

  return specs.map((s, idx) => {
    const w = 440
    const h = 550
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const g = c.getContext('2d')
    if (g) {
      g.fillStyle = s.bg
      g.fillRect(0, 0, w, h)

      // Soft studio radial rim light
      const grad = g.createRadialGradient(w * (0.35 + (idx % 3) * 0.15), h * 0.3, 20, w * 0.5, h * 0.48, w * 0.85)
      grad.addColorStop(0, s.glow)
      grad.addColorStop(0.55, s.accent)
      grad.addColorStop(1, 'rgba(19, 13, 42, 0.25)')
      g.globalAlpha = 0.72
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      g.globalAlpha = 1

      // Sculptural portrait head + shoulders silhouette
      g.fillStyle = s.bg === '#130d2a' ? '#090617' : '#130d2a'
      g.beginPath()
      g.arc(w * 0.5, h * 0.41, 76, 0, Math.PI * 2)
      g.fill()

      g.beginPath()
      g.ellipse(w * 0.5, h * 0.88, 150, 175, 0, Math.PI, Math.PI * 2)
      g.fill()

      // Highlight arc rim on portrait silhouette
      g.strokeStyle = s.glow
      g.lineWidth = 6
      g.beginPath()
      g.arc(w * 0.5, h * 0.41, 78, -Math.PI * 0.82 + (idx % 4) * 0.25, Math.PI * 0.08)
      g.stroke()

      // Darkroom contact-sheet edge ticks & frame index
      g.fillStyle = 'rgba(255,255,255,0.7)'
      g.font = '600 16px system-ui, sans-serif'
      g.fillText(`AV-${String(idx + 1).padStart(2, '0')}A`, 24, 34)
      g.fillRect(24, h - 28, 36, 3)
    }
    return {
      src: c.toDataURL('image/png'),
      alt: `${s.title} — ${s.subtitle}`,
      title: s.title,
      subtitle: s.subtitle,
    }
  })
}

function getOrCreateShadowSprite(state: ContactEngineState): HTMLCanvasElement | null {
  if (state.shadowSprite) return state.shadowSprite
  if (typeof document === 'undefined') return null

  const size = 256
  const pad = 44
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const g = c.getContext('2d')
  if (!g) return null

  g.shadowColor = 'rgba(0, 0, 0, 0.5)'
  g.shadowBlur = 24
  g.shadowOffsetX = 0
  g.shadowOffsetY = 0
  g.fillStyle = 'rgba(0, 0, 0, 0.42)'
  traceRoundedRect(g, pad, pad, size - pad * 2, size - pad * 2, 18)
  g.fill()

  state.shadowSprite = c
  return c
}

export function createImageEntries(
  items: ContactSheetItem[],
  onImageReady: () => void,
  maxCachedSide = 720,
): { entries: ImageEntry[]; cancel: () => void } {
  let disposed = false
  const sideCap = clamp(Math.round(maxCachedSide), 320, 1280)

  const entries: ImageEntry[] = items.map((item) => ({
    item,
    colorCanvas: null,
    grayCanvas: null,
    natW: 0,
    natH: 0,
    ready: false,
    failed: false,
  }))

  const processLoaded = (entry: ImageEntry, img: HTMLImageElement) => {
    if (disposed) return
    const nw = img.naturalWidth || 400
    const nh = img.naturalHeight || 500
    const ratio = Math.min(1, sideCap / Math.max(nw, nh))
    const cw = Math.max(1, Math.round(nw * ratio))
    const ch = Math.max(1, Math.round(nh * ratio))

    const colorCanvas = document.createElement('canvas')
    colorCanvas.width = cw
    colorCanvas.height = ch
    const cctx = colorCanvas.getContext('2d')
    if (!cctx) return
    cctx.drawImage(img, 0, 0, cw, ch)

    const grayCanvas = document.createElement('canvas')
    grayCanvas.width = cw
    grayCanvas.height = ch
    const gctx = grayCanvas.getContext('2d')
    if (gctx) {
      gctx.drawImage(colorCanvas, 0, 0)
      try {
        const imgData = gctx.getImageData(0, 0, cw, ch)
        const data = imgData.data
        for (let p = 0; p < data.length; p += 4) {
          const lum = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114
          // Subtle silver-gelatin contrast curve baked once offscreen
          const boosted = clamp((lum - 128) * 1.14 + 128, 0, 255)
          data[p] = boosted
          data[p + 1] = boosted
          data[p + 2] = boosted
        }
        gctx.putImageData(imgData, 0, 0)
      } catch {
        // Ignore CORS-tainted canvas readback and keep raw canvas fallback
      }
    }

    const finalGray = grayCanvas.width > 0 ? grayCanvas : colorCanvas
    entry.colorCanvas = colorCanvas
    entry.grayCanvas = finalGray
    entry.natW = cw
    entry.natH = ch
    entry.ready = true

    onImageReady()
  }

  entries.forEach((entry) => {
    if (!entry.item.src) {
      entry.failed = true
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => processLoaded(entry, img)).catch(() => processLoaded(entry, img))
      } else {
        processLoaded(entry, img)
      }
    }
    img.onerror = () => {
      entry.failed = true
    }
    img.src = entry.item.src
  })

  return {
    entries,
    cancel: () => {
      disposed = true
    },
  }
}

export function createEngineState(
  initialCount: number,
  entries: ImageEntry[],
): ContactEngineState {
  const slots: PhotoSlot[] = []
  const drawOrder: number[] = []
  const count = clamp(Math.round(initialCount), 1, MAX_CONTACT_COUNT)

  // Golden-ratio angle distribution keeps every radius ring balanced across [0, 1)
  const golden = 2.399963229728653

  for (let i = 0; i < MAX_CONTACT_COUNT; i++) {
    const phase = (i % count) / count + unitHash(i + 17) * (0.45 / count)
    const evenAngle = (i * golden) % (Math.PI * 2)
    const jitter = (unitHash(i + 73) - 0.5) * 0.42
    slots.push({
      slotIndex: i,
      t: phase % 1,
      angle: evenAngle + jitter,
      sizeSeed: unitHash(i + 131) * 2 - 1,
      rollSeed: unitHash(i + 241) * 2 - 1,
      wx: (unitHash(i + 307) * 2 - 1) * 1.2,
      wy: (unitHash(i + 419) * 2 - 1) * 1.2,
      itemIndex: entries.length > 0 ? i % entries.length : 0,
      catchProgress: 0,
      openProgress: 0,
      cx: 0,
      cy: 0,
      w: 0,
      h: 0,
      rollRad: 0,
      alpha: 0,
      visible: false,
    })
    drawOrder.push(i)
  }

  return {
    width: 1,
    height: 1,
    dpr: 1,
    shadowSprite: null,
    slots,
    drawOrder,
    entries,
    globalItemCursor: entries.length > 0 ? count % entries.length : 0,
    boostVelocity: 0,
    speedMultiplier: 1,
    targetSpeedMultiplier: 1,
    boostHoldTimer: 0,
    rotVelocity: 0,
    dragRotation: 0,
    isPointerOver: false,
    isDragging: false,
    pointerX: 0,
    pointerY: 0,
    caughtSlot: -1,
    focusedSlot: -1,
    openSlot: -1,
    openProgress: 0,
    captionRect: { x: 0, y: 0, w: 0, h: 0, itemIndex: -1, opacity: 0 },
  }
}

export function resyncSlotCount(state: ContactEngineState, nextCount: number) {
  const count = clamp(Math.round(nextCount), 1, MAX_CONTACT_COUNT)
  const golden = 2.399963229728653
  for (let i = 0; i < count; i++) {
    const s = state.slots[i]
    if (!Number.isFinite(s.t)) s.t = i / count
    if (!s.angle) {
      s.angle = ((i * golden) % (Math.PI * 2)) + (unitHash(i + 73) - 0.5) * 0.42
    }
  }
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  if (rad <= 0) {
    ctx.rect(x, y, w, h)
    return
  }
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad)
  ctx.lineTo(x + w, y + h - rad)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h)
  ctx.lineTo(x + rad, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad)
  ctx.lineTo(x, y + rad)
  ctx.quadraticCurveTo(x, y, x + rad, y)
  ctx.closePath()
}

export function hitTestSlots(
  state: ContactEngineState,
  count: number,
  px: number,
  py: number,
): number {
  const activeCount = clamp(Math.round(count), 1, MAX_CONTACT_COUNT)
  // Front-most first (drawOrder is sorted ascending by t)
  for (let k = activeCount - 1; k >= 0; k--) {
    const idx = state.drawOrder[k]
    if (idx >= activeCount) continue
    const slot = state.slots[idx]
    if (!slot.visible || slot.alpha < 0.06) continue
    const dx = px - slot.cx
    const dy = py - slot.cy
    const cos = Math.cos(-slot.rollRad)
    const sin = Math.sin(-slot.rollRad)
    const lx = dx * cos - dy * sin
    const ly = dx * sin + dy * cos
    if (Math.abs(lx) <= slot.w * 0.5 && Math.abs(ly) <= slot.h * 0.5) {
      return idx
    }
  }
  return -1
}

export function stepAndDraw(
  ctx: CanvasRenderingContext2D,
  state: ContactEngineState,
  cfg: EngineConfig,
  dtRaw: number,
) {
  const dt = clamp(dtRaw, 0.0005, 1 / 30)
  const W = state.width
  const H = state.height
  const d = state.dpr || 1
  if (W <= 1 || H <= 1) return

  const activeCount = clamp(Math.round(cfg.count), 1, MAX_CONTACT_COUNT)
  const itemCount = state.entries.length

  // Clear background in logical canvas coordinates
  ctx.setTransform(d, 0, 0, d, 0, 0)
  ctx.globalAlpha = 1
  ctx.clearRect(0, 0, W, H)
  if (cfg.backgroundColor && cfg.backgroundColor !== 'transparent') {
    ctx.fillStyle = cfg.backgroundColor
    ctx.fillRect(0, 0, W, H)
  }

  // Decay drag momentum & boost smoothly (~0.94 per 60fps frame)
  const decay = Math.pow(0.94, dt * 60)
  state.dragRotation += state.rotVelocity * dt * 60
  state.rotVelocity *= decay
  if (Math.abs(state.rotVelocity) < 1e-5) state.rotVelocity = 0

  if (cfg.paused || cfg.reducedMotion) {
    state.speedMultiplier = 1
    state.targetSpeedMultiplier = 1
    state.boostHoldTimer = 0
  } else {
    if (state.boostHoldTimer > 0) {
      state.boostHoldTimer -= dt
      if (state.boostHoldTimer <= 0) {
        state.boostHoldTimer = 0
        state.targetSpeedMultiplier = 1
      }
    }
    // Fast attack, slow release: speed jumps up with a scroll flick, then glides down
    const slowingDown =
      Math.abs(state.targetSpeedMultiplier) < Math.abs(state.speedMultiplier)
    const multLerp = 1 - Math.pow(slowingDown ? 0.965 : 0.86, dt * 60)
    state.speedMultiplier += (state.targetSpeedMultiplier - state.speedMultiplier) * multLerp
    if (Math.abs(state.speedMultiplier - state.targetSpeedMultiplier) < 0.001) {
      state.speedMultiplier = state.targetSpeedMultiplier
    }
  }

  const autoSpeed = cfg.paused || cfg.reducedMotion ? 0 : cfg.speed
  const rawHoverMult =
    state.isPointerOver && !state.isDragging ? 1 - clamp(cfg.hoverSlow, 0, 1) : 1
  const rushMix = clamp(Math.abs(state.speedMultiplier) - 1, 0, 1)
  const hoverMult = rawHoverMult + (1 - rawHoverMult) * rushMix
  const deltaT =
    autoSpeed * dt * 0.25 * hoverMult * state.speedMultiplier + state.boostVelocity * dt

  state.boostVelocity *= decay
  if (Math.abs(state.boostVelocity) < 1e-5) state.boostVelocity = 0

  // Smoothly animate open progress (0.6s ease-out)
  if (state.openSlot >= 0) {
    state.openProgress = Math.min(1, state.openProgress + dt / 0.6)
  } else if (state.openProgress > 0) {
    state.openProgress = Math.max(0, state.openProgress - dt / 0.4)
  }

  const minSide = Math.min(W, H)
  const halfDiag = 0.5 * Math.hypot(W, H)
  const r0 = clamp(cfg.blankArea, 0, 0.8) * halfDiag
  const rush = clamp(cfg.rush, 0, 1)
  const centerX = W * 0.5
  const centerY = H * 0.5

  // Advance phases & compute spatial transforms
  for (let i = 0; i < activeCount; i++) {
    const slot = state.slots[i]
    const isCaught = cfg.catchOnHover && state.caughtSlot === i && state.openSlot < 0
    const isOpen = state.openSlot === i

    if (!isCaught && !isOpen) {
      slot.t += deltaT
      if (itemCount > 0) {
        while (slot.t >= 1) {
          slot.t -= 1
          slot.wx = worldSpread()
          slot.wy = worldSpread()
          slot.itemIndex = state.globalItemCursor % itemCount
          state.globalItemCursor = (state.globalItemCursor + 1) % itemCount
        }
        while (slot.t < 0) {
          slot.t += 1
          state.globalItemCursor = (state.globalItemCursor - 1 + itemCount) % itemCount
          slot.itemIndex = state.globalItemCursor
        }
      } else {
        slot.t = ((slot.t % 1) + 1) % 1
      }
    }

    // Smooth catch easing
    const targetCatch = isCaught ? 1 : 0
    slot.catchProgress += (targetCatch - slot.catchProgress) * Math.min(1, dt * 12)
    if (Math.abs(slot.catchProgress - targetCatch) < 0.002) slot.catchProgress = targetCatch

    const t = slot.t
    const theta = slot.angle + cfg.spiral * t * Math.PI + state.dragRotation
    let baseCx: number
    let baseCy: number
    let baseH: number
    let baseW: number
    let edgeAlpha = 1
    if (cfg.perspective) {
      // Camera fly-through: world x/y, depth z falls linearly, project with FOCAL / z
      const z = PERSP_FAR - t * (PERSP_FAR - PERSP_NEAR)
      const s = PERSP_FOCAL / z
      baseCx = centerX + slot.wx * W * s
      baseCy = centerY + slot.wy * H * s
      baseW = (W >= 768 ? 190 : 150) * s
      baseH = baseW / clamp(cfg.aspect, 0.25, 2.5)
      // Keep the centre clear: a card stays hidden while any part of it is inside the blank circle
      const gapX = Math.max(0, Math.abs(baseCx - centerX) - baseW / 2)
      const gapY = Math.max(0, Math.abs(baseCy - centerY) - baseH / 2)
      edgeAlpha = Math.min(1, t * 1.5) * smoothstep(r0, r0 * 1.15 + 1, Math.hypot(gapX, gapY))
    } else {
      const denom = 1 - 0.8 * rush * t
      const sCurve = denom > 1e-4 ? (t / denom) * (1 - 0.8 * rush) : t
      const r = r0 + (halfDiag - r0) * sCurve
      baseCx = centerX + Math.cos(theta) * r
      baseCy = centerY + Math.sin(theta) * r
      const scaleCurve = 0.16 + 1.64 * Math.pow(t, 1.15)
      const sizeMult = 1 + cfg.sizeVariance * slot.sizeSeed
      baseH = Math.max(8, cfg.size * minSide * scaleCurve * sizeMult * (1 + 0.08 * slot.catchProgress))
      baseW = baseH * clamp(cfg.aspect, 0.25, 2.5)

      // Compute edge fade across outer edgeFade fraction between r0 and canvas border along theta
      const ux = Math.cos(theta)
      const uy = Math.sin(theta)
      const edgeDist = Math.min(
        centerX / Math.max(Math.abs(ux), 1e-4),
        centerY / Math.max(Math.abs(uy), 1e-4),
      )
      const edgeSpan = Math.max(1, edgeDist - r0)
      const edgeU = (r - r0) / edgeSpan
      edgeAlpha =
        cfg.edgeFade > 0 ? 1 - smoothstep(1 - clamp(cfg.edgeFade, 0, 1), 1.06, edgeU) : 1
    }

    let drawCx = baseCx
    let drawCy = baseCy
    let drawW = baseW
    let drawH = baseH
    let drawRoll = ((slot.rollSeed * cfg.roll) * Math.PI) / 180
    let drawAlpha = edgeAlpha

    if (isOpen && state.openProgress > 0) {
      const k = easeOutCubic(state.openProgress)
      const targetMax = minSide * 0.7
      const fitScale = Math.min(targetMax / Math.max(baseW, 1), targetMax / Math.max(baseH, 1))
      const openW = baseW * fitScale
      const openH = baseH * fitScale

      drawCx = baseCx + (centerX - baseCx) * k
      drawCy = baseCy + (centerY - baseCy) * k
      drawW = baseW + (openW - baseW) * k
      drawH = baseH + (openH - baseH) * k
      drawRoll = drawRoll * (1 - k)
      drawAlpha = edgeAlpha + (1 - edgeAlpha) * k
    }

    const marginPad = cfg.border > 0 ? cfg.border * drawH : 0
    const halfBound = 0.55 * (Math.max(drawW, drawH) + marginPad * 2) + drawH * 0.16
    const inBounds =
      drawCx + halfBound > 0 &&
      drawCx - halfBound < W &&
      drawCy + halfBound > 0 &&
      drawCy - halfBound < H

    slot.cx = drawCx
    slot.cy = drawCy
    slot.w = drawW
    slot.h = drawH
    slot.rollRad = drawRoll
    slot.alpha = clamp(drawAlpha, 0, 1)
    slot.visible = slot.alpha > 0.01 && drawW > 2 && drawH > 2 && (inBounds || isOpen)
  }

  // Insertion sort active drawOrder ascending by phase t (zero allocations)
  for (let i = 0; i < activeCount; i++) {
    state.drawOrder[i] = i
  }
  for (let i = 1; i < activeCount; i++) {
    const key = state.drawOrder[i]
    const keyT = state.slots[key].t
    let j = i - 1
    while (j >= 0 && state.slots[state.drawOrder[j]].t > keyT) {
      state.drawOrder[j + 1] = state.drawOrder[j]
      j--
    }
    state.drawOrder[j + 1] = key
  }

  // Draw all non-opened slots back to front
  for (let k = 0; k < activeCount; k++) {
    const idx = state.drawOrder[k]
    if (idx === state.openSlot && state.openProgress > 0) continue
    drawPhotoSlot(ctx, state, cfg, state.slots[idx], idx === state.focusedSlot, false)
  }

  // Dim canvas cleanly when a photo is opened, then draw opened photo on top
  if (state.openSlot >= 0 && state.openProgress > 0) {
    const openSlot = state.slots[state.openSlot]
    const dimK = easeOutCubic(state.openProgress)
    ctx.setTransform(d, 0, 0, d, 0, 0)
    ctx.globalAlpha = 0.6 * dimK
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, W, H)

    drawPhotoSlot(ctx, state, cfg, openSlot, state.openSlot === state.focusedSlot, true)

    state.captionRect.x = openSlot.cx
    state.captionRect.y = openSlot.cy + openSlot.h * (0.5 + cfg.border) + 14
    state.captionRect.w = Math.max(openSlot.w, 260)
    state.captionRect.h = 64
    state.captionRect.itemIndex = openSlot.itemIndex
    state.captionRect.opacity = dimK
  } else {
    state.captionRect.opacity = 0
    state.captionRect.itemIndex = -1
  }

  ctx.setTransform(d, 0, 0, d, 0, 0)
  ctx.globalAlpha = 1
}

function drawPhotoSlot(
  ctx: CanvasRenderingContext2D,
  state: ContactEngineState,
  cfg: EngineConfig,
  slot: PhotoSlot,
  isFocused: boolean,
  isOpenHero: boolean,
) {
  if (!slot.visible) return
  const entry = state.entries[slot.itemIndex]
  if (!entry || !entry.ready || !entry.colorCanvas) return

  const h = slot.h
  const w = slot.w
  // Perspective mode: grey and dim far away, full colour up close, over the whole flight (like the demo's grayscale/brightness)
  const dev = isOpenHero ? 1 : cfg.perspective ? slot.t : clamp(slot.t / 0.3, 0, 1)
  const devMix = clamp(cfg.develop, 0, 1)

  // Fade alpha: at develop 0 -> alpha = dev; at develop 1 -> silver print emerges quickly by dev^1.5
  // (perspective mode already fades by depth in slot.alpha)
  const silverAlpha = clamp(Math.pow(dev, 1.5) * 1.15, 0, 1)
  const devAlpha = cfg.perspective ? 1 : dev * (1 - devMix) + Math.max(dev * 0.35, silverAlpha) * devMix
  const finalAlpha = slot.alpha * (isOpenHero ? 1 : devAlpha)
  if (finalAlpha <= 0.01) return

  const margin = cfg.border > 0 ? cfg.border * h : 0
  const cardW = w + margin * 2
  const cardH = h + margin * 2
  const refH = Math.max(8, cfg.size * Math.min(state.width, state.height))
  const cornerR = cfg.radius <= 0 ? 0 : Math.max(2, cfg.radius * (h / refH))

  const d = state.dpr || 1
  const cos = slot.rollRad === 0 ? 1 : Math.cos(slot.rollRad)
  const sin = slot.rollRad === 0 ? 0 : Math.sin(slot.rollRad)
  ctx.setTransform(d * cos, d * sin, -d * sin, d * cos, d * slot.cx, d * slot.cy)

  // Cached offscreen soft shadow sprite (no per-frame ctx.shadowBlur)
  if (cfg.shadow > 0) {
    const sprite = getOrCreateShadowSprite(state)
    if (sprite) {
      const catchBoost = 1 + 0.65 * slot.catchProgress
      const spread = cfg.shadow * 0.14 * h * catchBoost
      const offsetY = cfg.shadow * 0.04 * h * catchBoost
      ctx.globalAlpha = clamp(cfg.shadow * finalAlpha * (1 + 0.3 * slot.catchProgress), 0, 1)
      ctx.drawImage(
        sprite,
        -cardW * 0.5 - spread,
        -cardH * 0.5 - spread + offsetY,
        cardW + spread * 2,
        cardH + spread * 2,
      )
    }
  }

  // Optional photographic border paper behind photo
  if (margin > 0) {
    ctx.globalAlpha = slot.alpha
    ctx.fillStyle = cfg.borderColor || '#FFFFFF'
    traceRoundedRect(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, cornerR)
    ctx.fill()
  }

  // Compute cover-crop source coordinates & map cleanly into reusable pattern matrix
  const imgAspect = entry.natW / Math.max(1, entry.natH)
  const targetAspect = w / Math.max(1, h)
  let sx = 0
  let sy = 0
  let sw = entry.natW
  let sh = entry.natH
  if (imgAspect > targetAspect) {
    sw = entry.natH * targetAspect
    sx = (entry.natW - sw) * 0.5
  } else {
    sh = entry.natW / targetAspect
    sy = (entry.natH - sh) * 0.5
  }

  const innerR = Math.max(margin > 0 ? 1 : cornerR, cornerR - margin * 0.35)
  if (innerR > 0.5) {
    ctx.save()
    traceRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, innerR)
    ctx.clip()
  }

  // Darkroom developing sequence: two drawImage calls with globalAlpha (monochrome first -> colour reveal)
  const colorReveal = cfg.perspective ? dev : smoothstep(0.35, 1, dev)
  const colorMix = isOpenHero ? 1 : colorReveal * devMix + (1 - devMix)
  const grayCanvas = entry.grayCanvas || entry.colorCanvas

  if (devMix > 0 && colorMix < 0.999 && grayCanvas) {
    ctx.globalAlpha = finalAlpha
    ctx.drawImage(grayCanvas, sx, sy, sw, sh, -w * 0.5, -h * 0.5, w, h)

    // Subtle brightness/contrast toning under-veil that lifts with dev^1.5
    const veilFrac = (1 - Math.pow(dev, 1.5)) * devMix
    const veilIdx = Math.round(clamp(veilFrac, 0, 1) * VEIL_STEPS)
    if (veilIdx > 0) {
      ctx.globalAlpha = finalAlpha
      ctx.fillStyle = VEIL_FILLS[veilIdx]
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h)
    }
  }

  if (colorMix > 0.01) {
    ctx.globalAlpha = finalAlpha * clamp(colorMix, 0, 1)
    ctx.drawImage(entry.colorCanvas, sx, sy, sw, sh, -w * 0.5, -h * 0.5, w, h)
  }

  if (innerR > 0.5) {
    ctx.restore()
  }

  // 1px inside rim & keyboard/catch highlight outline
  if (cfg.rim > 0) {
    ctx.globalAlpha = slot.alpha * clamp(cfg.rim, 0, 1)
    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 1
    traceRoundedRect(ctx, -cardW * 0.5 + 0.5, -cardH * 0.5 + 0.5, cardW - 1, cardH - 1, cornerR)
    ctx.stroke()
  }

  if (isFocused) {
    ctx.globalAlpha = 1
    ctx.strokeStyle = '#baff00'
    ctx.lineWidth = 2.5
    traceRoundedRect(ctx, -cardW * 0.5 - 3, -cardH * 0.5 - 3, cardW + 6, cardH + 6, cornerR + 3)
    ctx.stroke()
  }
}
