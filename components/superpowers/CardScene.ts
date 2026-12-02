// WebGL card layer for SuperPowers (premotio.com-style): bent pages, per-card motion blur + RGB split.
// No depth blur: a card that is not moving is drawn from one mipmapped, anisotropic texture read, perfectly sharp.
// The GSAP timeline animates plain state objects in CSS terms (px, deg, y down); this file draws them.
// Loaded with import() so three.js stays out of the first page load.
import * as THREE from 'three'

// a card's RING SLOT pose (timeline-driven). Its flight in the opening burst and the blend into the slot are worked out\n// here from time (flight) and the scrubbed timeline time (capture), so the timeline never animates them.
export type CardState = { x: number; y: number; z: number; rotationX: number; rotationY: number; rotationZ: number; scale: number; bend: number; o: number }
export type GroupState = { x: number; y: number; rotationX: number; rotationY: number; rotationZ: number; scale: number }

export const PERSPECTIVE = 1100 // px: camera distance, same as the old CSS perspective so timeline numbers keep their meaning
const PAD = 2 // px of quad around each card for the anti-aliased edge (the smear widens the quad itself)
const RAD = Math.PI / 180
export const PIXEL_RATIO_CAP = 1.5
// opening burst: geometry, timing and look all come from ./burst.ts (the one place to tweak)
import {
  DRIVER, N, SCROLL_SECONDS, SEGMENTS, BLUR_SAMPLES, BASE_W_VW, TUNE, BLUR_EXPOSURE, BLUR_MAX, SPEED_SMOOTHING,
  clockOf, tripOf, poseOf, flightAngleOf, captureOf, CAPTURE_RANK, ON_SHARE, smooth,
} from './burst'

const vertexShader = /* glsl */ `
uniform vec2 uCard;
uniform float uBend;
uniform float uBlur; // card px of motion smear along uDir: the quad grows by it so the smear is never cut off
uniform vec2 uDir;
varying vec2 vP;
void main() {
  vec3 p = vec3(position.xy * (uCard + 2.0 * ${PAD}.0 + abs(uDir) * uBlur), 0.0);
  // page curl along the width: on the ring a card's +x edge is the spine (towards the axis) and stays put, the free
  // -x edge lifts most, like a fanned book page
  float f = clamp((uCard.x * 0.5 - p.x) / uCard.x, 0.0, 1.0);
  p.z = uBend * uCard.x * 0.5 * f * f;
  vP = p.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`

const fragmentShader = /* glsl */ `
uniform sampler2D uMap;
uniform float uHasMap;
uniform vec4 uCover;
uniform vec2 uCard;
uniform float uOpacity;
uniform float uRadius;
uniform float uBlur; // card px of smear along uDir; 0 = sharp (one texture read)
uniform float uSplit; // card px between R, G and B along uDir
uniform vec2 uDir;
varying vec2 vP;

float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
// rounded-rect coverage, anti-aliased over one screen pixel whatever the card's size on screen
float edge(vec2 p) { float d = sdRound(p, uCard * 0.5, uRadius); float aa = max(fwidth(d), 1e-3) * 0.75; return 1.0 - smoothstep(-aa, aa, d); }

void main() {
  vec2 uv = (vP / uCard + 0.5) * uCover.xy + uCover.zw;
  vec2 px = uCover.xy / uCard; // one card pixel in texture space
  vec3 c;
  float a;
  if (uBlur < 0.01) {
    c = texture2D(uMap, uv).rgb;
    a = edge(vP);
  } else {
    // smear along the card's own screen motion; R and B pulled apart along it
    vec2 k = uDir * uSplit;
    float bias = log2(1.0 + uBlur / float(${BLUR_SAMPLES}));
    c = vec3(0.0);
    a = 0.0;
    for (int s = 0; s < ${BLUR_SAMPLES}; s++) {
      vec2 o = uDir * uBlur * (float(s) / float(${BLUR_SAMPLES - 1}) - 0.5);
      c.r += texture2D(uMap, uv + (o + k) * px, bias).r;
      c.g += texture2D(uMap, uv + o * px, bias).g;
      c.b += texture2D(uMap, uv + (o - k) * px, bias).b;
      a += edge(vP + o);
    }
    c /= float(${BLUR_SAMPLES});
    a /= float(${BLUR_SAMPLES});
  }
  a *= uOpacity;
  if (a < 0.01) discard; // keeps the transparent margin out of the depth buffer
  c = mix(vec3(0.86), c, uHasMap); // linear 0.86 ~ sRGB 0.93 mist while the image loads
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`

// flow.start: seconds (performance.now) when the section entered view, Infinity before that (all cards parked off screen);
// flow.scroll: 0..1 progress of the opening scroll (DRIVER 'scroll'); flow.time: the scrubbed timeline time (capture)
export function createCardScene(host: HTMLElement, srcs: string[], cards: CardState[], groups: GroupState[], flow: { scroll: number; start: number; time: number }) {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null // no WebGL: SuperPowers still runs its service pages, just without the card layer
  }
  // 1.5, not 2 (measured on an Iris Xe at 2x: ring/wall 28-36 fps at 2, see the QA notes); 1x screens are unaffected
  renderer.setPixelRatio(Math.min(devicePixelRatio, PIXEL_RATIO_CAP))
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
  host.appendChild(renderer.domElement)

  const camera = new THREE.PerspectiveCamera(50, 1, 10, 20000) // far plane past the tunnel's deepest card
  camera.position.z = PERSPECTIVE
  const scene = new THREE.Scene()
  // tilt > orbit > spin, exactly the old nested 3D divs
  const g = groups.map(() => { const o = new THREE.Group(); o.rotation.order = 'ZYX'; return o })
  scene.add(g[0]); g[0].add(g[1]); g[1].add(g[2])

  const geo = new THREE.PlaneGeometry(1, 1, SEGMENTS, SEGMENTS)
  const shared = { uCard: { value: new THREE.Vector2(160, 213) }, uRadius: { value: 12 } }
  const aniso = renderer.capabilities.getMaxAnisotropy()
  const loader = new THREE.TextureLoader()
  const textures = new Map<string, Promise<THREE.Texture>>()
  const load = (src: string) => {
    if (!textures.has(src)) textures.set(src, loader.loadAsync(src).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace
      t.generateMipmaps = true
      t.minFilter = THREE.LinearMipmapLinearFilter
      t.magFilter = THREE.LinearFilter
      t.anisotropy = aniso
      t.needsUpdate = true
      return t
    }))
    return textures.get(src)!
  }

  const loadedAt = new Float64Array(srcs.length).fill(Infinity)
  const meshes = srcs.map((src, k) => {
    const uniforms = {
      ...shared, uMap: { value: null as THREE.Texture | null }, uHasMap: { value: 0 },
      uCover: { value: new THREE.Vector4(1, 1, 0, 0) }, uOpacity: { value: 1 }, uBend: { value: 0 },
      uBlur: { value: 0 }, uSplit: { value: 0 }, uDir: { value: new THREE.Vector2(0, 1) },
    }
    // DoubleSide: on the ring half the pages face away from the camera and were culled (only half a ring showed)
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, side: THREE.DoubleSide }))
    scene.add(m) // not under the groups: sync() blends a free (tunnel) pose with the grouped ring-slot pose
    load(src).then((t) => {
      // object-fit: cover into a 3:4 card
      const img = t.image as HTMLImageElement
      const ia = img.width / img.height, ca = 3 / 4
      const sx = ia > ca ? ca / ia : 1, sy = ia > ca ? 1 : ia / ca
      uniforms.uCover.value.set(sx, sy, (1 - sx) / 2, (1 - sy) / 2)
      uniforms.uMap.value = t
      uniforms.uHasMap.value = 1
      loadedAt[k] = performance.now() / 1000 // fade in over 0.3 s: never a grey placeholder card on screen
      dirty = true
    }).catch(() => { /* missing image: the card stays mist-grey */ })
    return m
  })
  const uni = (i: number) => (meshes[i].material as THREE.ShaderMaterial).uniforms

  // CSS -> three: y flips, so rotations about X and Z flip sign; CSS order rotate(Z) rotateY rotateX = Euler 'ZYX'
  const place = (o: THREE.Object3D, s: GroupState) => {
    o.position.set(s.x, -s.y, (s as CardState).z ?? 0)
    o.rotation.set(-s.rotationX * RAD, s.rotationY * RAD, -s.rotationZ * RAD)
    o.scale.setScalar(s.scale)
  }
  // each card has two poses: its ring slot (inside the tilt/orbit/spin groups, driven by the timeline) and its flight
  // pose (world space, so the ring spinning never drags the cards still flying). capture b (0..1) blends them.
  const slot = new THREE.Object3D(), free = new THREE.Object3D()
  slot.rotation.order = free.rotation.order = 'ZYX'
  const sp = new THREE.Vector3(), fp = new THREE.Vector3(), sq = new THREE.Quaternion(), fq = new THREE.Quaternion()
  const ss = new THREE.Vector3(), fs = new THREE.Vector3(), mat = new THREE.Matrix4()
  // per card: flight seconds spent "held" by the capture. While a card blends into the ring its own flight clock stands
  // still, so it blends from the exact pose it was caught in; scrolled back out, it flies on from that same pose.
  const held = new Float64Array(meshes.length)
  const capture = new Float32Array(meshes.length), tripP = new Float32Array(meshes.length), tripA = new Float32Array(meshes.length)
  const curl = new Float32Array(meshes.length), loopOf = new Float64Array(meshes.length).fill(NaN)
  let prevClock = NaN, flying = false
  const sync = () => {
    groups.forEach((s, k) => place(g[k], s))
    g[0].updateMatrixWorld(true)
    // seconds into the burst: since the section entered view, or the opening scroll mapped onto the same timeline
    const tt = DRIVER === 'time' ? performance.now() / 1000 - flow.start : flow.scroll * SCROLL_SECONDS
    const clock = Number.isFinite(tt) ? clockOf(tt) : -Infinity
    if (!Number.isFinite(clock)) held.fill(0) // left the section upwards: every card back to its first loop
    const dClock = Number.isFinite(clock) && Number.isFinite(prevClock) ? Math.max(0, clock - prevClock) : 0
    prevClock = clock
    // all N cards share the loop; ~`visible` of the uncaptured ones are on screen at once
    const visible = Math.min(N, w < 768 ? TUNE.visibleMobile : TUNE.visibleDesktop)
    const period = Math.max(TUNE.life, (N * TUNE.life * ON_SHARE) / visible)
    const base = (BASE_W_VW / 100) * w / cardW // burst cards: every one BASE_W_VW wide at z = 0
    flying = false
    meshes.forEach((m, i) => {
      const s = cards[i], u = uni(i)
      const b = captureOf(CAPTURE_RANK[i], flow.time), d = 1 - b
      capture[i] = b
      if (b > 0) held[i] += dClock
      place(slot, s)
      slot.updateMatrix()
      mat.multiplyMatrices(g[2].matrixWorld, slot.matrix).decompose(sp, sq, ss)
      let fade = 1
      if (d > 0.001) {
        flying = true
        const { p, loop } = tripOf(i, clock - held[i], period)
        // size f on screen comes from depth: z = camera - camera / f. Placed at s / f, the card projects exactly s px
        // out on its straight radial line, at exactly f x BASE_W wide (near the camera at the end of the trip)
        const q = poseOf(i, p, w, h), a = flightAngleOf(i, loop) * RAD, z = PERSPECTIVE - PERSPECTIVE / q.f, r = q.s / q.f
        free.position.set(Math.cos(a) * r, -Math.sin(a) * r, z)
        free.rotation.set(-q.rx * RAD, q.ry * RAD, -q.rz * RAD)
        free.scale.setScalar(base)
        free.updateMatrix()
        free.matrix.decompose(fp, fq, fs)
        sp.lerp(fp, d); sq.slerp(fq, d); ss.lerp(fs, d)
        fade = q.o // the only opacity change: the fade-in just out of the hole
        if (loop !== loopOf[i]) { loopOf[i] = loop; respawn[i] = 1 } // jumped from off screen back to the hole
        tripP[i] = p; tripA[i] = a; curl[i] = q.curl
      } else { tripP[i] = 1; curl[i] = 0 }
      m.position.copy(sp); m.quaternion.copy(sq); m.scale.copy(ss)
      u.uBend.value = s.bend * b + curl[i] * d // ring/wall curl from the timeline, a subtle own curl in flight
      const ready = Math.min(1, Math.max(0, (performance.now() / 1000 - loadedAt[i]) / 0.3)) // texture loaded + 0.3 s
      if (ready < 1) dirty = true
      u.uOpacity.value = s.o * (b + d * fade) * ready // a captured card blends from its flight opacity to the slot's
      m.visible = u.uOpacity.value > 0.001
    })
  }

  // per-card screen speed -> motion smear. Each card's centre and local axes are projected to css px; the speed is
  // smoothed, and below TUNE.blurThreshold the smear is exactly 0 (the sharp one-read path in the shader)
  const prev = meshes.map(() => ({ x: NaN, y: NaN })), speed = new Float32Array(meshes.length), respawn = new Uint8Array(meshes.length)
  const pv = new THREE.Vector3()
  const toPx = (m: THREE.Object3D, x: number, y: number) => {
    pv.set(x, y, 0).applyMatrix4(m.matrixWorld).project(camera)
    return { x: ((pv.x + 1) / 2) * w, y: ((1 - pv.y) / 2) * h }
  }
  let lastT = 0, scrollBoost = 0
  const stats = { inFlight: 0, inRing: 0, visible: 0 } // on-screen counts, for the dev counter
  // QA probe, per card: screen x, y, opacity, projected width (bbox), cut by a viewport edge (0/1), smear px, texture loaded
  const PS = 7, probe = new Float32Array(meshes.length * PS)
  const motion = () => {
    const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(1 / 240, now - lastT))
    lastT = now
    const k = 1 - Math.exp(-dt / SPEED_SMOOTHING), unit = w / 1440
    let moving = false
    stats.inFlight = stats.inRing = 0
    meshes.forEach((m, i) => {
      const u = uni(i)
      if (respawn[i]) { respawn[i] = 0; prev[i].x = NaN; speed[i] = 0 } // not a 1000px move: the card restarted
      if (!m.visible) { prev[i].x = NaN; speed[i] = 0; u.uBlur.value = 0; u.uSplit.value = 0; probe[i * PS + 2] = 0; return }
      const c = toPx(m, 0, 0), ax = toPx(m, 1, 0), ay = toPx(m, 0, 1)
      { // bbox of the four corners on screen: projected size and whether a viewport edge cuts the card
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
        for (const [cx, cy] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
          const q = toPx(m, cx * cardW, cy * cardW * 4 / 3); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y)
        }
        const inside = x1 > 0 && x0 < w && y1 > 0 && y0 < h, whole = x0 >= 0 && x1 <= w && y0 >= 0 && y1 <= h
        const o = i * PS
        probe[o] = c.x; probe[o + 1] = c.y; probe[o + 2] = u.uOpacity.value; pv.setFromMatrixPosition(m.matrixWorld); probe[o + 3] = cardW * m.scale.x * PERSPECTIVE / Math.max(1, PERSPECTIVE - pv.z)
        probe[o + 4] = inside && !whole ? 1 : 0; probe[o + 6] = u.uHasMap.value
      }
      const m00 = ax.x - c.x, m10 = ax.y - c.y, m01 = ay.x - c.x, m11 = ay.y - c.y
      const det = m00 * m11 - m01 * m10, scale = Math.sqrt(Math.abs(det)) // screen px per card px
      // on screen: the card's centre within the viewport grown by about half its size, and not faded out
      const half = (cardW * 0.7) * scale
      if (c.x > -half && c.x < w + half && c.y > -half && c.y < h + half && u.uOpacity.value > 0.05) {
        if (capture[i] > 0) stats.inRing++; else stats.inFlight++
      }
      const v = Number.isNaN(prev[i].x) ? { x: 0, y: 0 } : { x: (c.x - prev[i].x) / dt, y: (c.y - prev[i].y) / dt }
      prev[i].x = c.x; prev[i].y = c.y
      speed[i] += (Math.hypot(v.x, v.y) - speed[i]) * k
      if (speed[i] > 1) moving = true // keep rendering until the filter has settled
      // captured/ring/wall cards (capture[i] -> 1): speed-gated only, so a still card is exactly sharp (crisp ring/wall)
      const over = speed[i] - TUNE.blurThreshold
      const fast = over > 0 ? Math.min(BLUR_MAX * unit, over * BLUR_EXPOSURE * TUNE.blurStrength * (1 + scrollBoost)) : 0
      // flying cards: strong near the hole (p < 0.3) and near the edge (p > 0.7), light mid-flight - driven by flight
      // progress, NOT gated by the speed threshold, so it never drops to exactly 0 at the ends of a trip
      const shape = Math.max(1 - smooth(0, 0.3, tripP[i]), smooth(0.7, 1, tripP[i]))
      const flight = (1 - capture[i]) * TUNE.flightBlurMax * unit * shape
      const smear = fast + flight
      probe[i * PS + 5] = 0
      if (smear <= 0.01 || Math.abs(det) < 1e-4) { u.uBlur.value = 0; u.uSplit.value = 0; return } // still, or edge-on
      // screen direction (own motion, else radial) -> card px: invert the projected local axes (M), v_local = M^-1 v
      const dx = fast > 0 ? v.x : Math.cos(tripA[i]), dy = fast > 0 ? v.y : Math.sin(tripA[i])
      const lx = (m11 * dx - m01 * dy) / det, ly = (-m10 * dx + m00 * dy) / det, len = Math.hypot(lx, ly) || 1
      u.uDir.value.set(lx / len, ly / len)
      u.uBlur.value = smear / scale
      u.uSplit.value = u.uBlur.value * TUNE.rgbSplit
      probe[i * PS + 5] = smear
    })
    stats.visible = stats.inFlight + stats.inRing
    return moving
  }

  let w = 1, h = 1, cardW = 160, dirty = true, moving = false
  const resize = (cardWidth: number) => {
    w = host.clientWidth || innerWidth; h = host.clientHeight || innerHeight
    cardW = cardWidth
    renderer.setSize(w, h, false)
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
    // scroll speed 0..1: a small global boost on top of each card's own smear (only cards already over the threshold)
    setVelocity: (v: number) => { if (scrollBoost !== v * 0.5) { scrollBoost = v * 0.5; dirty = true } },
    invalidate: () => { dirty = true },
    stats: () => ({ ...stats }),
    probe: () => Array.from(probe),
    probeP: () => Array.from(tripP), // QA only: each card's flight progress 0..1 (1 = not flying)
    render: () => {
      // free-floating cards change every frame; moving ones keep rendering until their smear has settled to 0
      if (!visible || (!dirty && !moving && !flying)) return
      sync()
      scene.updateMatrixWorld()
      moving = motion()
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
