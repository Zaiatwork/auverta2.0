'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Mesh, Plane, Program, Renderer, RenderTarget, Texture, Transform, Triangle } from 'ogl'
import { ensureGsap, gsap } from '@/src/lib/motion'

export interface WorkGalleryItem {
  id: string
  index: string
  title: string
  client: string
  discipline: string
  year: string
  outcome: string
  summary: string
  deliverables: string[]
  image: string
}

interface CurvedWorkGalleryProps {
  items: WorkGalleryItem[]
  viewMode: 'curve' | 'grid'
  reduceMotion: boolean
  onActiveChange?: (index: number, item: WorkGalleryItem) => void
  onSelectItem?: (item: WorkGalleryItem) => void
}

const wrap = (v: number, span: number) => ((((v + span / 2) % span) + span) % span) - span / 2
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

const cardVertex = /* glsl */ `#version 300 es
in vec3 position;
in vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uX;
uniform vec2 uRes;
uniform float uS;
uniform float uGrid;
uniform vec4 uGR;
uniform float uMobile;
out vec2 vUv;
out vec2 vSize;

void main() {
  vUv = uv;
  float W = uRes.x;
  float H = uRes.y;
  float distMult = mix(1.0, 1.45, uMobile);

  float cardW = mix(0.205, 0.38, uMobile) * W * uS;
  float leftX = (uX * W) - cardW * 0.5;
  float vx = leftX + (position.x + 0.5) * cardW;
  float dxn = (vx - W * 0.5) / W;

  float topBase = mix(0.14, 0.18, uMobile);
  float botBase = mix(0.76, 0.74, uMobile);
  float topY = H * (topBase - 0.03 * smoothstep(0.30, 0.45, abs(dxn * distMult)));
  float botY = H * (botBase - 0.145 * smoothstep(0.12, 0.39, abs(uX - 0.5) * distMult));

  float curveH = max(40.0, botY - topY) * uS;
  float curveCenterY = (topY + botY) * 0.5;
  float vy = curveCenterY + (-position.y) * curveH;

  // Grid rect target (px space from top-left)
  float gx = uGR.x + (position.x + 0.5) * uGR.z;
  float gy = uGR.y + (0.5 - position.y) * uGR.w;

  float fx = mix(vx, gx, uGrid);
  float fy = mix(vy, gy, uGrid);
  vSize = mix(vec2(cardW, curveH), uGR.zw, uGrid);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(fx, H - fy, 0.0, 1.0);
}
`

const cardFragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uImage;
uniform float uReady;
uniform float uRev;
uniform float uHover;
uniform float uDpr;
in vec2 vUv;
in vec2 vSize;
out vec4 fragColor;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = (vUv - 0.5) * vSize;
  float radius = vSize.x * 0.048;
  float d = roundedBox(px, vSize * 0.5, radius);
  float edgeMask = 1.0 - smoothstep(-0.8 / uDpr, 0.8 / uDpr, d);
  if (edgeMask <= 0.002) discard;

  // Cover UV aspect math
  float cardAspect = vSize.x / max(vSize.y, 1.0);
  float imgAspect = uImage.x / max(uImage.y, 1.0);
  vec2 scale = imgAspect > cardAspect ? vec2(cardAspect / imgAspect, 1.0) : vec2(1.0, imgAspect / cardAspect);
  vec2 imgUv = (vUv - 0.5) * scale + 0.5;
  vec3 tex = texture(tMap, clamp(imgUv, 0.001, 0.999)).rgb;

  // Smooth soft-lilac to photograph fade (zero square pixel blocks)
  vec3 placeholder = vec3(0.933, 0.922, 0.965);
  float fade = smoothstep(0.0, 1.0, uReady * uRev);
  vec3 col = mix(placeholder, tex, fade);

  // Subtle hover highlight
  col = mix(col, min(col * 1.05 + vec3(0.02), vec3(1.0)), uHover);
  float alpha = edgeMask * smoothstep(0.0, 0.35, uRev);
  fragColor = vec4(col, alpha);
}
`

const bgVertex = /* glsl */ `#version 300 es
in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const bgFragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  // Auverta paper (#faf9fc) with gentle lilac (#eeebf6) center lift
  vec3 paper = vec3(0.9804, 0.9765, 0.9882);
  vec3 lilac = vec3(0.9333, 0.9216, 0.9647);
  float dist = length((vUv - vec2(0.5, 0.44)) * vec2(uRes.x / max(uRes.y, 1.0), 1.0));
  vec3 col = mix(lilac, paper, smoothstep(0.0, 0.88, dist));
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.008;
  fragColor = vec4(col + grain, 1.0);
}
`

const glassVertex = /* glsl */ `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const glassFragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
out vec4 fragColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 uv = px / uRes;
  vec2 center = uRes * 0.5;
  float minDim = min(uRes.x, uRes.y);
  float rad = 0.18 * minDim;

  // Distance inside rounded viewport boundary (positive inside, 0 at edge)
  float d = -sdRoundBox(px - center, center, rad);
  float rim = 0.14 * minDim * (1.0 + 0.25 * smoothstep(0.25, 0.0, uv.y));
  float t = clamp(1.0 - d / max(rim, 1.0), 0.0, 1.0);

  // Outward normal from signed distance box
  float eps = 1.5;
  float sdX = sdRoundBox((px + vec2(eps, 0.0)) - center, center, rad) - sdRoundBox((px - vec2(eps, 0.0)) - center, center, rad);
  float sdY = sdRoundBox((px + vec2(0.0, eps)) - center, center, rad) - sdRoundBox((px - vec2(0.0, eps)) - center, center, rad);
  vec2 outward = normalize(vec2(sdX, sdY) + vec2(1e-5));
  vec2 tang = vec2(-outward.y, outward.x);

  // Sample inward across the glass slab rim
  vec2 refractPx = px - outward * (t * t) * rim * 0.42;
  vec2 rOff = (refractPx - px) * 1.06;
  vec2 gOff = (refractPx - px) * 1.00;
  vec2 bOff = (refractPx - px) * 0.94;

  float spread = (t * t * t) * 0.0028 * minDim;
  vec3 accum = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float s = (float(i) - 2.0) * 0.5 * spread;
    vec2 tShift = tang * s;
    float r = texture(tScene, clamp((px + rOff + tShift) / uRes, 0.001, 0.999)).r;
    float g = texture(tScene, clamp((px + gOff + tShift) / uRes, 0.001, 0.999)).g;
    float b = texture(tScene, clamp((px + bOff + tShift) / uRes, 0.001, 0.999)).b;
    accum += vec3(r, g, b);
  }
  vec3 col = accum / 5.0;

  // Three drifting border fields mapped to Auverta prism (Violet #5a1cff, Lime #baff00, Pink #ff3fa4)
  float ang = atan((px.y - uRes.y * 0.5) / max(uRes.y, 1.0), (px.x - uRes.x * 0.5) / max(uRes.x, 1.0));
  float lV = smoothstep(0.32, 0.90, 0.5 + 0.5 * (0.62 * sin(2.0 * ang + 0.55 * uTime) + 0.38 * sin(3.0 * ang - 0.41 * uTime + 1.7)));
  float lL = smoothstep(0.32, 0.90, 0.5 + 0.5 * (0.62 * sin(2.0 * ang - 0.47 * uTime + 2.3) + 0.38 * sin(ang - 0.33 * uTime + 4.1)));
  float lP = smoothstep(0.32, 0.90, 0.5 + 0.5 * (0.62 * sin(ang + 0.38 * uTime + 4.6) + 0.38 * sin(3.0 * ang + 0.52 * uTime + 0.9)));
  lL *= 1.0 - 0.55 * lP;

  vec3 prism =
    lV * vec3(0.353, 0.110, 1.000) +
    lL * vec3(0.729, 1.000, 0.000) +
    lP * vec3(1.000, 0.247, 0.643);

  float k = min(min(px.x, uRes.x - px.x) / (0.12 * uRes.x), min(px.y / (0.19 * uRes.y), (uRes.y - px.y) / (0.09 * uRes.y)));
  float mask = pow(1.0 - clamp(k, 0.0, 1.0), 1.65);

  col = mix(col, prism * 0.30 + vec3(0.76, 0.74, 0.90), clamp(mask * 0.16, 0.0, 0.22));
  fragColor = vec4(col, 1.0);
}
`

export default function CurvedWorkGallery({
  items,
  viewMode,
  reduceMotion,
  onActiveChange,
  onSelectItem,
}: CurvedWorkGalleryProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const titleWrapRef = useRef<HTMLHeadingElement>(null)
  const labelElsRef = useRef<Array<HTMLDivElement | null>>([])
  const viewModeRef = useRef(viewMode)
  const itemsRef = useRef(items)
  const callbacksRef = useRef({ onActiveChange, onSelectItem })

  const [activeIdx, setActiveIdx] = useState(0)
  const [webglFallback, setWebglFallback] = useState(false)

  useEffect(() => {
    viewModeRef.current = viewMode
  }, [viewMode])

  useEffect(() => {
    itemsRef.current = items
    callbacksRef.current = { onActiveChange, onSelectItem }
  }, [items, onActiveChange, onSelectItem])

  const activeItem = items[activeIdx] ?? items[0]
  const activeTitle = activeItem?.title ?? ''

  // Animate active project title with Auverta's exact site-wide masked word reveal
  useEffect(() => {
    const el = titleWrapRef.current
    if (!el || reduceMotion) return

    ensureGsap()
    const words = el.querySelectorAll<HTMLElement>('[data-active-word]')
    if (!words.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: 'power3.out',
        },
      )
    }, el)

    return () => ctx.revert()
  }, [activeTitle, reduceMotion])

  // Render 3 copies seamlessly so track never shows an empty gap
  const deckItems = items.length ? [...items, ...items, ...items] : []

  useEffect(() => {
    queueMicrotask(() => {
      setActiveIdx(0)
    })

    const container = stageRef.current
    if (!container || !items.length) return

    let renderer: Renderer
    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: false,
        antialias: false,
        depth: false,
      })
    } catch {
      queueMicrotask(() => setWebglFallback(true))
      return
    }
    if (!renderer.isWebgl2) {
      renderer.gl.getExtension('WEBGL_lose_context')?.loseContext()
      queueMicrotask(() => setWebglFallback(true))
      return
    }

    const gl = renderer.gl
    const canvas = gl.canvas
    canvas.style.position = 'absolute'
    canvas.style.inset = '0'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    canvas.setAttribute('aria-hidden', 'true')
    container.prepend(canvas)

    const camera = new Camera(gl, { near: -10, far: 10 })
    const scene = new Transform()
    const target = new RenderTarget(gl, { width: 2, height: 2, depth: false })

    const bgMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: new Program(gl, {
        vertex: bgVertex,
        fragment: bgFragment,
        uniforms: { uRes: { value: [1, 1] }, uTime: { value: 0 } },
        depthTest: false,
        depthWrite: false,
      }),
    })

    const glassUniforms = {
      tScene: { value: target.texture },
      uRes: { value: [1, 1] },
      uDpr: { value: 1 },
      uTime: { value: 0 },
    }
    const glassMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: new Program(gl, {
        vertex: glassVertex,
        fragment: glassFragment,
        uniforms: glassUniforms,
        depthTest: false,
        depthWrite: false,
      }),
    })

    const geom = new Plane(gl, { width: 1, height: 1, widthSegments: 48, heightSegments: 1 })
    const totalCopies = items.length * 3

    interface CardInstance {
      mesh: Mesh
      program: Program
      itemIndex: number
      rev: number
      hover: number
      scale: number
      lastUx: number
    }

    const textures = items.map((item) => {
      const tex = new Texture(gl, { minFilter: gl.LINEAR, magFilter: gl.LINEAR })
      const info = { tex, ready: 0, size: [1, 1] as [number, number] }
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        tex.image = img
        tex.update()
        info.size = [img.naturalWidth || 1, img.naturalHeight || 1]
        info.ready = 1
      }
      img.src = item.image
      return info
    })

    const cards: CardInstance[] = Array.from({ length: totalCopies }, (_, i) => {
      const itemIndex = i % items.length
      const program = new Program(gl, {
        vertex: cardVertex,
        fragment: cardFragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          tMap: { value: textures[itemIndex].tex },
          uImage: { value: textures[itemIndex].size },
          uReady: { value: 0 },
          uX: { value: 0.5 },
          uRes: { value: [1, 1] },
          uS: { value: 1 },
          uGrid: { value: 0 },
          uGR: { value: [0, 0, 100, 140] },
          uMobile: { value: 0 },
          uRev: { value: reduceMotion ? 1 : 0 },
          uHover: { value: 0 },
          uDpr: { value: 1 },
        },
      })
      const mesh = new Mesh(gl, { geometry: geom, program })
      mesh.frustumCulled = false // positions come from the shader, not the plane's bounds
      mesh.setParent(scene)
      return {
        mesh,
        program,
        itemIndex,
        rev: reduceMotion ? 1 : 0,
        hover: 0,
        scale: 1,
        lastUx: 0,
      }
    })

    let width = 1
    let height = 1
    let pos = 0
    let targetPos = 0
    let gridProgress = 0
    let hoveredCopy = -1
    let currentCenter = -1
    let lastTime = performance.now()
    let raf = 0
    let isVisible = true
    let disposed = false

    const startLoop = () => {
      if (raf || !isVisible || disposed) return
      lastTime = performance.now()
      raf = requestAnimationFrame(loop)
    }

    const pointer = { down: false, dragging: false, startX: 0, startTarget: 0, x: 0, y: 0 }

    const resize = () => {
      width = Math.max(1, container.clientWidth)
      height = Math.max(1, container.clientHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      renderer.dpr = dpr
      renderer.setSize(width, height)
      target.setSize(Math.max(2, Math.round(width * dpr)), Math.max(2, Math.round(height * dpr)))
      camera.orthographic({ left: 0, right: width, bottom: 0, top: height, near: -10, far: 10 })
      glassUniforms.tScene.value = target.texture
      glassUniforms.uRes.value = [width, height]
      glassUniforms.uDpr.value = dpr
      bgMesh.program.uniforms.uRes.value = [width, height]
    }

    const cardRect = (uxAbs: number, scale: number, isMob: boolean) => {
      const distMult = isMob ? 1.45 : 1
      const cw = (isMob ? 0.38 : 0.205) * width * scale
      const left = uxAbs * width - cw * 0.5
      const topBase = isMob ? 0.18 : 0.14
      const botBase = isMob ? 0.74 : 0.76
      const dxn = left / width - 0.5
      const topY = height * (topBase - 0.03 * smoothstep(0.3, 0.45, Math.abs(dxn * distMult)))
      const botY = height * (botBase - 0.145 * smoothstep(0.12, 0.39, Math.abs((uxAbs - 0.5) * distMult)))
      const ch = Math.max(40, botY - topY) * scale
      const cy = (topY + botY) * 0.5
      const rightDxn = (left + cw) / width - 0.5
      const rightTopY = height * (topBase - 0.03 * smoothstep(0.3, 0.45, Math.abs(rightDxn * distMult)))
      const tiltRad = Math.atan2(rightTopY - topY, cw)
      return { left, top: cy - ch * 0.5, cw, ch, tiltRad }
    }

    const resizeObs = new ResizeObserver(resize)
    resizeObs.observe(container)
    resize()

    const loop = (now: number) => {
      raf = 0
      if (!isVisible || disposed) return
      const rawDt = Math.max(0.001, (now - lastTime) / 1000)
      const dt = Math.min(0.05, rawDt)
      const revDt = Math.min(0.12, rawDt)
      lastTime = now
      const tSec = now * 0.001

      const isMob = width < 760
      const cardWFrac = isMob ? 0.38 : 0.205
      const gapFrac = isMob ? 0.02 : 0.012
      const pitch = cardWFrac + gapFrac
      const span = totalCopies * pitch

      // Smooth eased inertia (~10f ramp, ~30f decay)
      pos += (targetPos - pos) * (1 - Math.pow(1 - 0.12, dt * 30))

      const gridGoal = viewModeRef.current === 'grid' ? 1 : 0
      gridProgress += (gridGoal - gridProgress) * (1 - Math.pow(0.82, dt * 60))

      // Centered grid layout inside safe inner window
      const cols = items.length <= 3 ? Math.max(1, items.length) : isMob ? 2 : 3
      const rows = Math.max(1, Math.ceil(items.length / cols))
      const gGap = Math.max(12, Math.min(22, width * 0.018))
      const maxCardWFromW = (width * 0.68 - (cols - 1) * gGap) / cols
      const maxCardHFromH = (height * 0.78 - (rows - 1) * gGap) / rows
      const gW = Math.min(isMob ? width * 0.28 : width * 0.14, maxCardWFromW, maxCardHFromH * 0.72)
      const gH = gW / 0.72
      const totalGridW = cols * gW + (cols - 1) * gGap
      const totalGridH = rows * gH + (rows - 1) * gGap
      const startGX = (width - totalGridW) * 0.5
      const startGY = (height - totalGridH) * 0.5

      let bestDist = Infinity
      let bestItemIdx = 0

      cards.forEach((c, i) => {
        const texInfo = textures[c.itemIndex]
        const ux = wrap(i * pitch - pos, span)
        c.lastUx = ux

        if (reduceMotion) {
          c.rev = 1
        } else {
          c.rev = Math.min(1, c.rev + revDt / 0.45)
        }

        const hoverTarget = hoveredCopy === i ? 1 : 0
        c.hover += (hoverTarget - c.hover) * 0.16
        c.scale = 1 + 0.024 * c.hover

        const gridCol = c.itemIndex % cols
        const gridRow = Math.floor(c.itemIndex / cols)
        const gx = startGX + gridCol * (gW + gGap)
        const gy = startGY + gridRow * (gH + gGap)
        const visibleInGrid = i < items.length

        c.mesh.visible = gridProgress > 0.75 ? visibleInGrid : Math.abs(ux) < 0.88

        const dist = Math.abs(ux)
        if (dist < bestDist) {
          bestDist = dist
          bestItemIdx = c.itemIndex
        }

        c.program.uniforms.uImage.value = texInfo.size
        c.program.uniforms.uReady.value = texInfo.ready
        c.program.uniforms.uX.value = 0.5 + ux
        c.program.uniforms.uRes.value = [width, height]
        c.program.uniforms.uS.value = c.scale
        c.program.uniforms.uGrid.value = gridProgress
        c.program.uniforms.uGR.value = [gx, gy, gW, gH]
        c.program.uniforms.uMobile.value = isMob ? 1 : 0
        c.program.uniforms.uRev.value = c.rev
        c.program.uniforms.uHover.value = c.hover
        c.program.uniforms.uDpr.value = renderer.dpr

        // Position DOM label above card edge
        const labelEl = labelElsRef.current[i]
        if (labelEl) {
          if (gridProgress > 0.18 || Math.abs(ux) > 0.62) {
            labelEl.style.opacity = '0'
          } else {
            const rect = cardRect(0.5 + ux, c.scale, isMob)
            if (rect.left < 8 || rect.left + 84 > width) {
              labelEl.style.opacity = '0'
            } else {
              labelEl.style.opacity = '1'
              labelEl.style.transform = `translate3d(${(rect.left + 2).toFixed(1)}px, ${(rect.top - Math.max(18, height * 0.038)).toFixed(1)}px, 0) rotate(${rect.tiltRad.toFixed(4)}rad)`
            }
          }
        }
      })

      if (bestItemIdx !== currentCenter) {
        currentCenter = bestItemIdx
        setActiveIdx(bestItemIdx)
        const activeObj = itemsRef.current[bestItemIdx]
        if (activeObj) {
          callbacksRef.current.onActiveChange?.(bestItemIdx, activeObj)
        }
      }

      bgMesh.program.uniforms.uTime.value = tSec
      glassUniforms.uTime.value = tSec

      // Pass 1: Background + curved strip into offscreen RenderTarget
      renderer.render({ scene: bgMesh, target, clear: true })
      renderer.render({ scene, camera, target, clear: false })

      // Pass 2: Full-quad glass rim + Auverta prism edge lights
      renderer.bindFramebuffer()
      renderer.render({ scene: glassMesh })

      if (isVisible && !disposed) {
        raf = requestAnimationFrame(loop)
      }
    }

    // Sideways wheel or Shift+wheel only: vertical scrolling always stays with the page.
    const onWheel = (e: WheelEvent) => {
      if (viewModeRef.current === 'grid') return
      const shift = e.shiftKey && !e.deltaX
      const delta = shift ? e.deltaY : e.deltaX
      if (Math.abs(delta) <= Math.abs(shift ? 0 : e.deltaY)) return
      e.preventDefault()
      const mult = width < 760 ? 2 : 1
      targetPos += delta * 0.00042 * mult
    }

    const onPointerDown = (e: PointerEvent) => {
      const r = container.getBoundingClientRect()
      pointer.down = true
      pointer.dragging = false
      pointer.startX = e.clientX
      pointer.startTarget = targetPos
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
      onPointerMove(e) // touch has no hover, so pick the card under the finger now
    }

    const onPointerMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      pointer.x = x
      pointer.y = y

      if (pointer.down && viewModeRef.current === 'curve') {
        const dx = e.clientX - pointer.startX
        if (Math.abs(dx) > 5) pointer.dragging = true
        if (pointer.dragging) {
          targetPos = pointer.startTarget - (dx / width) * 1.1
        }
      }

      const isMob = width < 760
      let hit = -1
      if (gridProgress > 0.75) {
        const cols = items.length <= 3 ? Math.max(1, items.length) : isMob ? 2 : 3
        const rows = Math.max(1, Math.ceil(items.length / cols))
        const gGap = Math.max(12, Math.min(22, width * 0.018))
        const maxCardWFromW = (width * 0.68 - (cols - 1) * gGap) / cols
        const maxCardHFromH = (height * 0.78 - (rows - 1) * gGap) / rows
        const gW = Math.min(isMob ? width * 0.28 : width * 0.14, maxCardWFromW, maxCardHFromH * 0.72)
        const gH = gW / 0.72
        const startGX = (width - (cols * gW + (cols - 1) * gGap)) * 0.5
        const startGY = (height - (rows * gH + (rows - 1) * gGap)) * 0.5
        for (let i = 0; i < items.length; i++) {
          const col = i % cols
          const row = Math.floor(i / cols)
          const gx = startGX + col * (gW + gGap)
          const gy = startGY + row * (gH + gGap)
          if (x >= gx && x <= gx + gW && y >= gy && y <= gy + gH) {
            hit = i
            break
          }
        }
      } else {
        for (let i = 0; i < cards.length; i++) {
          const c = cards[i]
          if (!c.mesh.visible) continue
          const rect = cardRect(0.5 + c.lastUx, c.scale, isMob)
          if (x >= rect.left && x <= rect.left + rect.cw && y >= rect.top && y <= rect.top + rect.ch) {
            hit = i
            break
          }
        }
      }
      hoveredCopy = hit
      container.style.cursor = hit >= 0 ? 'pointer' : viewModeRef.current === 'curve' ? 'grab' : 'default'
    }

    const onPointerUp = () => {
      if (pointer.down && !pointer.dragging && hoveredCopy >= 0) {
        const clicked = itemsRef.current[cards[hoveredCopy].itemIndex]
        if (clicked) callbacksRef.current.onSelectItem?.(clicked)
      }
      pointer.down = false
      pointer.dragging = false
    }

    const onPointerCancel = () => {
      pointer.down = false
      pointer.dragging = false
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const pitch = width < 760 ? 0.38 + 0.02 : 0.205 + 0.012
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        targetPos += pitch
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        targetPos -= pitch
      } else if (e.key === 'Enter' && currentCenter >= 0) {
        e.preventDefault()
        const item = itemsRef.current[currentCenter]
        if (item) callbacksRef.current.onSelectItem?.(item)
      }
    }

    container.addEventListener('wheel', onWheel, { passive: false })
    container.addEventListener('pointerdown', onPointerDown)
    container.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    container.addEventListener('keydown', onKeyDown)

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible) startLoop()
        else {
          cancelAnimationFrame(raf)
          raf = 0
        }
      },
      { rootMargin: '250px' },
    )
    io.observe(container)

    document.fonts.ready.then(() => {
      if (disposed) return
      startLoop()
    })

    return () => {
      disposed = true
      isVisible = false
      io.disconnect()
      cancelAnimationFrame(raf)
      resizeObs.disconnect()
      container.removeEventListener('wheel', onWheel)
      container.removeEventListener('pointerdown', onPointerDown)
      container.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      container.removeEventListener('keydown', onKeyDown)
      textures.forEach((t) => gl.deleteTexture(t.tex.texture))
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
    }
  }, [items, reduceMotion])

  const progress = items.length > 1 ? activeIdx / (items.length - 1) : 0

  if (webglFallback) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectItem?.(item)}
            className="group flex flex-col text-left"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-night/12 bg-lilac auverta-card-shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-night/60">
              {item.index} / {item.discipline}
            </p>
            <p className="mt-1 font-display text-xl font-extrabold text-night group-hover:text-violet">
              {item.title}
            </p>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="relative w-full">
      <div
        ref={stageRef}
        tabIndex={0}
        aria-label="Client work WebGL gallery. Drag or use arrow keys, Enter to open"
        className="relative h-[460px] w-full touch-pan-y overflow-hidden rounded-[26px] border border-night/10 bg-paper focus-visible:outline-2 focus-visible:outline-violet sm:h-[540px]"
      >
        {/* Tilted JetBrains Mono card index labels anchored to curved card top edges */}
        {deckItems.map((item, i) => (
          <div
            key={`${item.id}-${i}`}
            ref={(el) => {
              labelElsRef.current[i] = el
            }}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-10 origin-bottom-left whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] text-night/60 transition-opacity duration-200"
            style={{ opacity: 0 }}
          >
            {item.index} / {item.discipline}
          </div>
        ))}
      </div>

      {/* Site-matched WordReveal masked slide headline + sliding 1px tick rule */}
      <div
        className={`mt-5 flex flex-col gap-3 transition-opacity duration-300 sm:flex-row sm:items-end sm:justify-between ${
          viewMode === 'grid' ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <h3
          ref={titleWrapRef}
          aria-label={activeTitle}
          className="auverta-headline min-h-[1.05em] text-[clamp(28px,3.8vw,54px)] text-night"
        >
          {activeTitle.split(' ').map((word, wi, arr) => (
            <span
              key={`${activeTitle}-${wi}`}
              className="relative inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
            >
              <span data-active-word className="inline-block will-change-transform">
                {word}
              </span>
              {wi < arr.length - 1 ? ' ' : null}
            </span>
          ))}
        </h3>

        <div className="flex items-center gap-4 sm:w-[240px]">
          <div className="relative h-px flex-1 bg-night/20">
            {/* Full-width track slides by transform so the tick never animates layout */}
            <div
              className="absolute inset-x-0 top-1/2 transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `translateX(${progress * 100}%)` }}
            >
              <span className="absolute left-0 h-[7px] w-[2px] -translate-y-1/2 bg-violet" />
            </div>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-night/60 tabular-nums">
            {String(activeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  )
}
