// WebGL card layer for SuperPowers (premotio.com-style): bent pages, depth-of-field blur, velocity blur + RGB split.
// The GSAP timeline animates plain state objects in CSS terms (px, deg, y down); this file draws them.
// Loaded with import() so three.js stays out of the first page load.
import * as THREE from 'three'

// d (0..1): how much the card is still free-floating in the opening tunnel; the timeline takes it to 0 as the card joins the ring
export type CardState = { x: number; y: number; z: number; rotationX: number; rotationY: number; rotationZ: number; scale: number; bend: number; o: number; d: number }
export type GroupState = { x: number; y: number; rotationX: number; rotationY: number; rotationZ: number; scale: number }

export const PERSPECTIVE = 1100 // px: camera distance, same as the old CSS perspective so timeline numbers keep their meaning
const PAD = 28 // px of quad around each card, room for its soft (blurred) edge
const RAD = Math.PI / 180
// opening burst: geometry, timing and look all come from ./burst.ts (the one place to tweak)
import {
  DRIVER, N, SCROLL_SECONDS, SEGMENTS, BEND_AMOUNT, STRETCH, BLUR_LENGTH, RGB_SPLIT, BLUR_SAMPLES,
  FEATHER, GLOW_COLOR, GLOW_WIDTH, BASE_W_VW,
  angleOf, rotationOf, progressOf, radiusOf, scaleOf, opacityOf, intensityOf, openRotYOf, travelInCardOf, holeRadius,
  globalOf, introAlphaOf,
} from './burst'
const glow = new THREE.Color(GLOW_COLOR) // as a GLSL vec3 below

const vertexShader = /* glsl */ `
uniform vec2 uCard;
uniform float uBend;
uniform float uIntensity; // burst warp, 0 = flat and sharp
uniform vec2 uDir; // travel direction in the card's own plane (unit)
uniform float uUnit; // innerWidth / 1440: every px constant below scales with the screen
varying vec2 vP;
varying float vDepth;
void main() {
  vec3 p = vec3(position.xy * (uCard + 2.0 * ${PAD}.0), 0.0);
  float xn = clamp(p.x / (uCard.x * 0.5), -1.0, 1.0);
  p.z = uBend * uCard.x * 0.5 * xn * xn; // page curl: edges lift, centre stays put
  vP = p.xy; // unwarped: texture and rounded corners follow the warp
  // warp along the travel direction: t = -1 (trailing end) .. 1 (leading end)
  float halfLen = 0.5 * (abs(uDir.x) * uCard.x + abs(uDir.y) * uCard.y);
  float t = clamp(dot(p.xy, uDir) / halfLen, -1.0, 1.0);
  p.z += uIntensity * ${BEND_AMOUNT.toFixed(1)} * uUnit * t * t; // parabolic bend
  p.xy += uDir * uIntensity * ${STRETCH.toFixed(3)} * t * halfLen; // stretch along the travel
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`

const fragmentShader = /* glsl */ `
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec4 uCover;
uniform vec2 uCard;
uniform float uOpacity;
uniform float uFocus;
uniform float uVel;
uniform float uRadius;
uniform float uIntensity; // burst warp: directional blur + RGB split along uDir, 0 = sharp
uniform vec2 uDir;
uniform vec3 uHole; // hole centre in device px (x, y) and device pixel ratio (z)
uniform float uHoleR; // css px, hole radius (R_HOLE_VW)
uniform float uUnit; // innerWidth / 1440
uniform float uPortal; // 1 = this card is in the burst (masked by the hole), 0 = ring / wall (never masked)
varying vec2 vP;
varying float vDepth;

float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

vec3 tap(vec2 uv, vec2 r, float bias) {
  vec3 c = texture2D(uMap, uv, bias).rgb * 0.4;
  c += texture2D(uMap, uv + vec2(r.x, 0.0), bias).rgb * 0.15;
  c += texture2D(uMap, uv - vec2(r.x, 0.0), bias).rgb * 0.15;
  c += texture2D(uMap, uv + vec2(0.0, r.y), bias).rgb * 0.15;
  c += texture2D(uMap, uv - vec2(0.0, r.y), bias).rgb * 0.15;
  return c;
}

void main() {
  // depth of field: sharp around the focus plane; cards near the camera go soft fast, far ones only a little
  float off = vDepth - uFocus;
  float dof = clamp((off < 0.0 ? -off / 340.0 : off / 1800.0) - 0.12, 0.0, 1.0);
  float blurPx = dof * 10.0 + uVel * 7.0;
  float smear = uIntensity * ${BLUR_LENGTH.toFixed(1)} * uUnit; // px, along the travel
  float a = (1.0 - smoothstep(-0.75 - blurPx - smear * 0.25, 0.75 + blurPx + smear * 0.25, sdRound(vP, uCard * 0.5, uRadius))) * uOpacity;
  // portal: measured on screen (gl_FragCoord), so it holds for bent, turned and far-away cards alike
  float holeD = distance(gl_FragCoord.xy, uHole.xy) / uHole.z; // css px from the hole centre
  float rHole = uHoleR;
  a *= mix(1.0, smoothstep(rHole, rHole + ${FEATHER.toFixed(1)} * uUnit, holeD), uPortal);
  if (a < 0.01) discard; // keeps the transparent margin out of the depth buffer

  vec2 uv = (vP / uCard + 0.5) * uCover.xy + uCover.zw;
  vec2 px = uCover.xy / uCard; // one card pixel in texture space
  vec2 r = px * blurPx * 0.6;
  float bias = log2(1.0 + blurPx * 0.5);
  vec3 c;
  if (uIntensity < 0.002) {
    vec2 split = vec2(px.x * (uVel * 9.0 + dof * 2.0), 0.0); // scroll-speed fringe
    c = vec3(tap(uv + split, r, bias).r, tap(uv, r, bias).g, tap(uv - split, r, bias).b);
  } else {
    // directional blur: samples spread along the travel; R and B pulled apart along it for the rainbow smear
    vec2 step = uDir * px * smear / float(${BLUR_SAMPLES});
    vec2 k = uDir * px * uIntensity * ${RGB_SPLIT.toFixed(1)} * uUnit;
    c = vec3(0.0);
    for (int s = 0; s < ${BLUR_SAMPLES}; s++) {
      vec2 o = step * (float(s) - float(${BLUR_SAMPLES - 1}) * 0.5);
      c.r += texture2D(uMap, uv + o + k, bias).r;
      c.g += texture2D(uMap, uv + o, bias).g;
      c.b += texture2D(uMap, uv + o - k, bias).b;
    }
    c /= float(${BLUR_SAMPLES});
  }
  c = mix(vec3(0.93), c, uHasMap);
  // light leaking out of the slot onto the edge nearest the hole; gone once the card is flat and sharp
  float leak = (1.0 - smoothstep(0.0, ${GLOW_WIDTH.toFixed(1)} * uUnit, holeD - rHole)) * uIntensity * uPortal;
  c += leak * vec3(${glow.r.toFixed(3)}, ${glow.g.toFixed(3)}, ${glow.b.toFixed(3)});
  gl_FragColor = vec4(c, a);
}`

// flow.start: seconds (performance.now) when the section entered view, Infinity before that (burst empty);
// flow.scroll: 0..1 progress of the opening scroll, used when DRIVER is 'scroll'
export function createCardScene(host: HTMLElement, srcs: string[], cards: CardState[], groups: GroupState[], flow: { scroll: number; start: number }) {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null // no WebGL: SuperPowers still runs its service pages, just without the card layer
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
  host.appendChild(renderer.domElement)

  const camera = new THREE.PerspectiveCamera(50, 1, 10, 20000) // far plane past the tunnel's deepest card
  camera.position.z = PERSPECTIVE
  const scene = new THREE.Scene()
  // tilt > orbit > spin, exactly the old nested 3D divs
  const g = groups.map(() => { const o = new THREE.Group(); o.rotation.order = 'ZYX'; return o })
  scene.add(g[0]); g[0].add(g[1]); g[1].add(g[2])

  const geo = new THREE.PlaneGeometry(1, 1, SEGMENTS, SEGMENTS) // dense both ways: the burst warp bends in any direction
  const shared = {
    uCard: { value: new THREE.Vector2(160, 213) }, uFocus: { value: PERSPECTIVE },
    uVel: { value: 0 }, uRadius: { value: 12 },
    uHole: { value: new THREE.Vector3(0, 0, 1) }, uHoleR: { value: 115 }, uUnit: { value: 1 },
  }
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const loader = new THREE.TextureLoader()
  const textures = new Map<string, Promise<THREE.Texture>>()
  const load = (src: string) => {
    if (!textures.has(src)) textures.set(src, loader.loadAsync(src).then((t) => { t.anisotropy = aniso; return t }))
    return textures.get(src)!
  }

  const meshes = srcs.map((src) => {
    const uniforms = {
      ...shared, uMap: { value: null as THREE.Texture | null }, uHasMap: { value: 0 },
      uCover: { value: new THREE.Vector4(1, 1, 0, 0) }, uOpacity: { value: 1 }, uBend: { value: 0 },
      uIntensity: { value: 0 }, uDir: { value: new THREE.Vector2(0, 1) }, uPortal: { value: 1 },
    }
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true }))
    scene.add(m) // not under the groups: sync() blends a free (tunnel) pose with the grouped ring-slot pose
    load(src).then((t) => {
      // object-fit: cover into a 3:4 card
      const img = t.image as HTMLImageElement
      const ia = img.width / img.height, ca = 3 / 4
      const sx = ia > ca ? ca / ia : 1, sy = ia > ca ? 1 : ia / ca
      uniforms.uCover.value.set(sx, sy, (1 - sx) / 2, (1 - sy) / 2)
      uniforms.uMap.value = t
      uniforms.uHasMap.value = 1
      dirty = true
    }).catch(() => { /* missing image: the card stays mist-grey */ })
    return m
  })

  // CSS -> three: y flips, so rotations about X and Z flip sign; CSS order rotate(Z) rotateY rotateX = Euler 'ZYX'
  const place = (o: THREE.Object3D, s: GroupState) => {
    o.position.set(s.x, -s.y, (s as CardState).z ?? 0)
    o.rotation.set(-s.rotationX * RAD, s.rotationY * RAD, -s.rotationZ * RAD)
    o.scale.setScalar(s.scale)
  }
  // each card has two poses: its ring slot (inside the tilt/orbit/spin groups, driven by the timeline) and its free
  // tunnel pose (world space, so the ring spinning never drags the cards still waiting their turn). d blends them.
  const slot = new THREE.Object3D(), free = new THREE.Object3D()
  slot.rotation.order = free.rotation.order = 'ZYX'
  const sp = new THREE.Vector3(), fp = new THREE.Vector3(), sq = new THREE.Quaternion(), fq = new THREE.Quaternion()
  const ss = new THREE.Vector3(), fs = new THREE.Vector3(), mat = new THREE.Matrix4()
  const sync = () => {
    groups.forEach((s, k) => place(g[k], s))
    g[0].updateMatrixWorld(true)
    // seconds into the burst: since the section entered view, or the opening scroll mapped onto the same timeline
    const tt = DRIVER === 'time' ? performance.now() / 1000 - flow.start : flow.scroll * SCROLL_SECONDS
    const global = globalOf(tt), introAlpha = introAlphaOf(tt)
    const base = (BASE_W_VW / 100) * w / cardW // burst cards: every one BASE_W_VW wide at scale 1
    meshes.forEach((m, i) => {
      const s = cards[i], u = (m.material as THREE.ShaderMaterial).uniforms, d = s.d
      place(slot, s)
      slot.updateMatrix()
      mat.multiplyMatrices(g[2].matrixWorld, slot.matrix).decompose(sp, sq, ss)
      let fade = 1, warp = 0
      if (d > 0.001) {
        if (i < N) {
          const born = progressOf(i, global)
          const p = Math.max(0, born) // not born yet: parked deep in the hole (and hidden below)
          const a = angleOf(i) * RAD, r = radiusOf(p, w)
          // only r moves; size, turn, opacity and warp are all read off r (burst.ts). z = 0, so the card sits exactly
          // r px from the centre on screen and perspective never inflates it. Turned edge-on about its own vertical
          // axis near the hole, facing the camera from R_RING (Euler ZYX: in-plane, then that).
          // (CSS angles are y-down, three is y-up: y and the in-plane rotation flip sign)
          free.position.set(Math.cos(a) * r, -Math.sin(a) * r, 0)
          free.rotation.set(0, openRotYOf(r, w) * RAD, -rotationOf(i, p) * RAD)
          free.scale.setScalar(scaleOf(r, w) * base)
          fade = born < 0 ? 0 : opacityOf(r, w) * introAlpha
          m.renderOrder = 1 + Math.round(r) // older (further out) cards draw over newer ones
          warp = intensityOf(r, w) * (1 + shared.uVel.value) // scrolling fast pushes the warp up
          const tc = travelInCardOf(i, p) * RAD
          u.uDir.value.set(Math.cos(tc), Math.sin(tc))
        } else fade = 0 // not in the burst: hidden until it flies into the ring
        free.updateMatrix()
      } else m.renderOrder = 0 // ring / wall: plain depth sorting
      if (d > 0.001) {
        free.matrix.decompose(fp, fq, fs)
        sp.lerp(fp, d); sq.slerp(fq, d); ss.lerp(fs, d)
      }
      m.position.copy(sp); m.quaternion.copy(sq); m.scale.copy(ss)
      u.uBend.value = s.bend
      u.uOpacity.value = s.o * (1 - d + d * fade)
      u.uIntensity.value = warp * d // ring and wall cards (d = 0) are always flat and sharp
      u.uPortal.value = d // only burst cards are cut by the hole; the ring later sits right over the centre
      m.visible = u.uOpacity.value > 0.001
    })
  }

  let w = 1, h = 1, cardW = 160, dirty = true
  const resize = (cardWidth: number) => {
    w = host.clientWidth || innerWidth; h = host.clientHeight || innerHeight
    cardW = cardWidth
    shared.uUnit.value = w / 1440
    shared.uHoleR.value = holeRadius(w)
    renderer.setSize(w, h, false)
    // hole centre in device px for gl_FragCoord: the canvas centre (gl_FragCoord's y runs up, symmetric here)
    const dpr = renderer.getPixelRatio()
    shared.uHole.value.set((w * dpr) / 2, (h * dpr) / 2, dpr)
    camera.aspect = w / h
    camera.fov = (2 * Math.atan(h / 2 / PERSPECTIVE)) / RAD // 1 world unit = 1 css px on the z = 0 plane
    camera.updateProjectionMatrix()
    shared.uCard.value.set(cardWidth, (cardWidth * 4) / 3)
    shared.uRadius.value = Math.min(14, cardWidth * 0.08) // radius-tile
    dirty = true
  }

  let visible = false
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true })
  io.observe(host)

  return {
    resize,
    setVelocity: (v: number) => { if (shared.uVel.value !== v) { shared.uVel.value = v; dirty = true } },
    invalidate: () => { dirty = true },
    render: () => {
      if (!visible || (!dirty && !cards.some((c) => c.d > 0.001))) return // free-floating cards change every frame
      sync()
      renderer.render(scene, camera)
      dirty = false
    },
    // where a card's centre sits on screen (css px), for the service page that opens out of it
    screenOf: (i: number) => {
      sync()
      scene.updateMatrixWorld()
      const v = new THREE.Vector3().setFromMatrixPosition(meshes[i].matrixWorld).project(camera)
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h }
    },
    dispose: () => {
      io.disconnect()
      meshes.forEach((m) => (m.material as THREE.Material).dispose())
      geo.dispose()
      textures.forEach((p) => p.then((t) => t.dispose()).catch(() => {}))
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
export type CardScene = NonNullable<ReturnType<typeof createCardScene>>
