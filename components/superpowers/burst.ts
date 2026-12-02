// ---- Opening burst: tweak here ------------------------------------------------------------------------------------
// Every card leaves the hole on its own STRAIGHT radial line (a new random direction each loop) and comes towards the
// camera until it is past the screen edge, then waits off screen for its next turn:
//   p = 0..1 along the trip; u = p + midSlow x sin(2 pi p) / 2 pi  (fast out of the hole, slower mid-screen, fast at the edge)
//   screen distance from the centre  s = u x TUNE.endDist x half-diagonal
//   projected size (x BASE_W)        f = SIZE.hole + SIZE.grow x (s / half-diagonal)^SIZE.pow, at most SIZE.max
// CardScene turns f into depth (z = camera - camera / f) and places the card at s / f, so on screen it sits exactly
// s px out on its line at exactly that size: perspective makes it grow but never bends the path. Its own 3D tumble
// (all three axes) turns it, not the path.
// Used by CardScene (WebGL, animated) and SuperPowers (copy + reduced-motion ring). No three.js in here.
export const DRIVER: 'time' | 'scroll' = 'time' // what moves the burst: seconds since the section entered view, or scroll
export const N = 40 // every card flies in the burst (= TILES.length); none is ever spawned or removed
export const STILL_N = 24 // reduced motion: cards held still on the ring
export const ON_SHARE = 0.89 // share of a trip a card spends on screen (calibrated: simulation + dev counter)
export const SCROLL_SECONDS = 6 // DRIVER 'scroll': the opening scroll plays this many seconds of the burst
export const START_ALPHA = 0.35 // faded just out of the hole, full by 12 % of the trip
export const TUMBLE = { start: 55, turnMin: 120, turnMax: 300 } // deg: random start tilt (x, y) and the turn over a trip
// path shape: at PATH.pm of the trip the card is PATH.um of the way out (mid-screen) and slowest; speeds are x the average
export const PATH = { pm: 0.37, um: 0.2, k0: 1.7, k1: 2.6 }
// x BASE_W on screen, as a function of flight progress p (not distance): f = hole + (max - hole) x p^pow.
// p^2 was measured to land ~52px at p=0.05 (hole), ~213px at p=0.5 (mid), 300-450px from about p=0.85 (edges).
export const SIZE = { hole: 0.32, pow: 1.7, max: 2.85 }
export const INTRO_FAST_FORWARD = 0.7 // trips packed into the first second so the screen fills fast ...
export const INTRO_TAU = 0.45 // ... easing into normal speed (s)
export const SEGMENTS = 24 // plane segments per side (the page curl bends them)
export const BLUR_SAMPLES = 6 // shader taps for a moving card (a still card reads its texture once)
export const BASE_W_VW = 11 // burst card width at z = 0 (size factor 1), in vw: 158px on a 1440 screen
// text over the cards: 'blend' = ink-blend + mix-blend-mode difference above the canvas (reads ink #1d1d1f on #f5f5f7,
// inverts over cards); 'under' = plain dark text below the canvas; 'over' = plain dark text above it
export const TEXT_MODE: 'blend' | 'under' | 'over' = 'blend'
// reduced motion: the burst cards held still on a ring of this radius (vw); ?debug=hole draws R_HOLE_VW
export const R_HOLE_VW = 8
export const R_RING_VW = 20
// copy choreography, seconds after the section enters view
export const LETTER_STAGGER = 0.04 // per letter; each letter fades over 4 letters' time (the soft tail)
export const LINE_DELAY = 0.25 // line 2 starts this long after line 1
export const RIGHT_DELAY = 0.3 // the right block starts this long after the left block
export const STAIR_START = 1.2 // staircase lines rise from here ...
export const STAIR_GAP = 0.12 // ... one after another
// --------------------------------------------------------------------------------------------------------------------
// Live-tunable values (the dev panel writes into this object; CardScene and SuperPowers read it every frame / refresh)
export const TUNE = {
  visibleDesktop: 26, // trade-off: the brief also asks 18-22, but that leaves some frames with fewer than 4 edge-cut cards // flying cards on screen at once before any capture, desktop ...
  visibleMobile: 10, // ... and below 768px wide
  captureStart: 0.12, // timeline units (scroll): the first card starts blending into the ring ...
  captureEnd: 1.6, // ... and the last one has landed in its slot
  captureStagger: 0.6, // 0 = all cards blend together, 1 = strictly one after another (each blend = 40 % of the window)
  flightBlurMax: 40, // px of directional smear at the hole and the edge (the pre-"crisp" baseline), ~0 mid-flight
  ringSpacing: 9, // deg between neighbours on the ring (40 x 9 = the full circle)
  ringTilt: -22, // deg: the ring leans towards the camera (seen a little from above)
  ringRadius: 1.7, // x card width, from the ring axis to each card's centre
  pageCurl: 0.2, // how far a ring card's free edge lifts, x half its width
  life: 3.4, // s one card takes from the centre to past the edge (burst speed)
  endDist: 1.4, // end of the path, x the viewport half-diagonal (was 30vw: 0.51x on a 1440 x 900 screen)
  midSpeed: 0.25, // speed mid-screen (x the average): low = cards linger mid-screen, then race out past the edges
  blurStrength: 1, // x: motion smear = (screen speed - threshold) x BLUR_EXPOSURE x this
  blurThreshold: 260, // px/s of a card's own (smoothed) screen speed; below it the card is exactly sharp
  rgbSplit: 0.3, // R/B pulled apart by this share of the smear length
}
export const BLUR_EXPOSURE = 0.06 // s: how long a "shutter" each smear covers (~24px at the edge speed)
export const BLUR_MAX = 90 // px on screen, cap
export const SPEED_SMOOTHING = 0.08 // s: time constant of the per-card speed filter

const hash = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s) }
export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** deg, CSS sense (0 = right, y down): golden-angle spread, so every direction is used and neighbours differ */
export const angleOf = (i: number) => -90 + i * 137.508 + (hash(i, 1) - 0.5) * 20
/** reduced-motion ring: deg, facing outward with a small per-card tilt */
export const rotationOf = (i: number, p: number) => angleOf(i) + 90 + (hash(i, 2) * 2 - 1) * 20 + p * 40
/** burst clock: seconds since entering, fast-forwarded during the intro so the screen fills quickly */
export const clockOf = (tt: number) => tt + INTRO_FAST_FORWARD * TUNE.life * (1 - Math.exp(-Math.max(0, tt) / INTRO_TAU))
/** card i's trip: position 0..1 and loop number. All N cards share the loop, one leaving the hole every period / N s;
 *  after a trip (p = 1, past the screen edge) a card stays parked off screen until its next turn, so it never fades
 *  out where you can see it. Before its first turn it is parked off screen too (loop -1). */
export const tripOf = (i: number, clock: number, period: number) => {
  const t = clock - (i / N) * period
  if (!(t >= 0)) return { p: 1, loop: -1 }
  const loop = Math.floor(t / period)
  return { p: Math.min(1, (t - loop * period) / TUNE.life), loop }
}
/** deg, CSS sense (0 = right, y down): a fresh random direction for every loop of every card */
export const flightAngleOf = (i: number, loop: number) => hash(i * 1.37 + loop * 7.91, 9) * 360
/** fixed shuffled capture order: rank[i] = when card i is pulled into the ring (0 = first) */
export const CAPTURE_RANK = (() => {
  const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => hash(a, 11) - hash(b, 11))
  const rank: number[] = []
  order.forEach((card, r) => { rank[card] = r })
  return rank
})()
/** 0..1 (power2.out): how far a card of this rank has blended from its flight into its ring slot at timeline time t */
export const captureOf = (rank: number, t: number) => {
  const span = Math.max(0.01, TUNE.captureEnd - TUNE.captureStart)
  const dur = Math.max(0.01, span * (1 - TUNE.captureStagger))
  const gap = (span - dur) / Math.max(1, N - 1)
  const x = Math.min(1, Math.max(0, (t - TUNE.captureStart - rank * gap) / dur))
  return 1 - (1 - x) ** 2
}
/** 0..1 distance along the trip: monotone cubic Hermite through (0,0) slope k0, (pm,um) slope TUNE.midSpeed, (1,1) slope k1 */
export const pathOf = (p: number) => {
  const { pm, um, k0, k1 } = PATH, km = TUNE.midSpeed
  const seg = (x: number, x0: number, x1: number, y0: number, y1: number, m0: number, m1: number) => {
    const dx = x1 - x0, t = (x - x0) / dx, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * dx * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * dx * m1
  }
  return p <= pm ? seg(p, 0, pm, 0, um, k0, km) : seg(p, pm, 1, um, 1, km, k1)
}
/** where card i is at trip position p. Screen distance u = pathOf(p): a card leaves the hole fast, slows down
 *  mid-screen and races out past the edge. Projected size is a SEPARATE curve of p (not of distance): SIZE.hole at
 *  the hole growing to SIZE.max at the edge, so each on-screen size band (hole/mid/edge) can be tuned on its own.
 *  The caller turns size into depth (z), so the card comes close to the camera while its screen path stays straight. */
export const poseOf = (i: number, p: number, w: number, h: number) => {
  const u = pathOf(p)
  const halfDiag = Math.hypot(w, h) / 2
  const s = u * TUNE.endDist * halfDiag
  const f = SIZE.hole + (SIZE.max - SIZE.hole) * p ** SIZE.pow
  const spin = (k: number) => (hash(i, k) < 0.5 ? -1 : 1) * (TUMBLE.turnMin + hash(i, k + 1) * (TUMBLE.turnMax - TUMBLE.turnMin))
  return {
    s, f,
    o: smooth(0, 0.04, p) * (START_ALPHA + (1 - START_ALPHA) * smooth(0.02, 0.12, p)), // faded only just out of the hole
    rx: (hash(i, 3) - 0.5) * 2 * TUMBLE.start + spin(4) * p, // own random turn on all three axes: edge-on and
    ry: (hash(i, 6) - 0.5) * 2 * TUMBLE.start + spin(7) * p, // back-side views come up during the trip
    rz: (hash(i, 9) - 0.5) * 360 + spin(10) * 0.4 * p,
    curl: (hash(i, 12) < 0.5 ? -1 : 1) * (0.06 + hash(i, 13) * 0.1), // subtle page curl in flight
  }
}
