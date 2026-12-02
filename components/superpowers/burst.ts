// ---- Opening burst: tweak here ------------------------------------------------------------------------------------
// Every card leaves the centre on its own STRAIGHT radial line (fixed direction per card, spread over 360 deg) and
// accelerates towards the camera until it is fully past the screen edge, then starts again:
//   p = 0..1 along the trip, e = p^TUNE.ease (ease-in)
//   screen distance from the centre  s = S0 + (TUNE.endDist x half-diagonal - S0) x e
//   depth                            z = Z_START + (Z_END - Z_START) x e   (towards the camera: small far -> big near)
// The card is placed at s x (camera - z) / camera, so on screen it sits exactly s px out on its line: perspective
// makes it grow but never bends the path. Its own 3D tumble turns it, not the path.
// Used by CardScene (WebGL, animated) and SuperPowers (copy + reduced-motion ring). No three.js in here.
export const DRIVER: 'time' | 'scroll' = 'time' // what moves the burst: seconds since the section entered view, or scroll
export const N = 24 // cards that take part in the burst (of the 40); the others wait hidden for the ring
export const SCROLL_SECONDS = 6 // DRIVER 'scroll': the opening scroll plays this many seconds of the burst
export const S0_VW = 4 // vw: start distance from the centre ("the hole")
export const Z_START = -800 // px (camera at +1100): further away and smaller at birth (~0.6x) ...
export const Z_END = 500 // ... close to the camera plane at the end (~1.8x the size it has at z = 0)
export const START_ALPHA = 0.35 // faded at birth (the centre stays light, like the reference), full by 30 % of the trip
export const TUMBLE = { start: 40, turn: 70 } // deg: random start tilt per axis, and how far it turns over a trip
export const INTRO_FAST_FORWARD = 0.7 // trips packed into the first second so the screen fills fast ...
export const INTRO_TAU = 0.45 // ... easing into normal speed (s)
export const SEGMENTS = 24 // plane segments per side (the page curl bends them)
export const BLUR_SAMPLES = 10 // shader taps for a moving card (a still card reads its texture once)
export const BASE_W_VW = 11 // burst card width at z = 0, in vw (~90px at birth, ~290px at the edge on a 1440 screen)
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
  visibleDesktop: 21, // cards in flight at once (of the N that take turns; ~18 of them on screen), desktop ...
  visibleMobile: 12, // ... and below 768px wide (~10 on screen)
  ringSpacing: 9, // deg between neighbours on the ring (40 x 9 = the full circle)
  ringTilt: -22, // deg: the ring leans towards the camera (seen a little from above)
  ringRadius: 1.7, // x card width, from the ring axis to each card's centre
  pageCurl: 0.2, // how far a ring card's free edge lifts, x half its width
  life: 3.4, // s one card takes from the centre to past the edge (burst speed)
  endDist: 1.4, // end of the path, x the viewport half-diagonal (was 30vw: 0.51x on a 1440 x 900 screen)
  ease: 2, // path ease-in power (2 = power2.in, 3 = power3.in)
  blurStrength: 1, // x: motion smear = (screen speed - threshold) x 0.02 s x this
  blurThreshold: 260, // px/s of a card's own (smoothed) screen speed; below it the card is exactly sharp
  rgbSplit: 0.3, // R/B pulled apart by this share of the smear length
}
export const BLUR_EXPOSURE = 0.02 // s: how long a "shutter" each smear covers
export const BLUR_MAX = 90 // px on screen, cap
export const SPEED_SMOOTHING = 0.08 // s: time constant of the per-card speed filter

const hash = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s) }
const frac = (x: number) => ((x % 1) + 1) % 1
export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** deg, CSS sense (0 = right, y down): golden-angle spread, so every direction is used and neighbours differ */
export const angleOf = (i: number) => -90 + i * 137.508 + (hash(i, 1) - 0.5) * 20
/** reduced-motion ring: deg, facing outward with a small per-card tilt */
export const rotationOf = (i: number, p: number) => angleOf(i) + 90 + (hash(i, 2) * 2 - 1) * 20 + p * 40
/** burst clock: seconds since entering, fast-forwarded during the intro so the screen fills quickly */
export const clockOf = (tt: number) => tt + INTRO_FAST_FORWARD * TUNE.life * (1 - Math.exp(-Math.max(0, tt) / INTRO_TAU))
/** this card's trip position 0..1, or -1 while it is not flying (not born yet / waiting for its next turn).
 *  `active` cards share the loop, one born every period / active seconds */
export const tripOf = (i: number, clock: number, active: number, period: number) => {
  if (i >= active) return -1
  const t = clock - (i / active) * period
  if (t < 0) return -1
  const p = (frac(t / period) * period) / TUNE.life
  return p <= 1 ? p : -1
}
/** where card i is at trip position p: screen distance (px), depth (px), size factor at z = 0, opacity, tumble (deg) */
export const poseOf = (i: number, p: number, w: number, h: number) => {
  const e = p ** TUNE.ease
  const halfDiag = Math.hypot(w, h) / 2, s0 = (S0_VW / 100) * w
  return {
    s: s0 + (TUNE.endDist * halfDiag - s0) * e,
    z: Z_START + (Z_END - Z_START) * e,
    o: smooth(0, 0.03, p) * (START_ALPHA + (1 - START_ALPHA) * smooth(0, 0.3, p)),
    rx: (hash(i, 3) - 0.5) * TUMBLE.start + (hash(i, 4) - 0.5) * TUMBLE.turn * p,
    ry: (hash(i, 5) - 0.5) * TUMBLE.start + (hash(i, 6) - 0.5) * TUMBLE.turn * p,
    rz: (hash(i, 7) - 0.5) * 2 * TUMBLE.start + (hash(i, 8) - 0.5) * 2 * TUMBLE.turn * p,
  }
}
/** intro: the whole burst fades in over its first 0.4 s */
export const introAlphaOf = (tt: number) => smooth(0, 0.4, tt)
