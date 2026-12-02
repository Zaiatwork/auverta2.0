// ---- Opening burst: tweak here ------------------------------------------------------------------------------------
// Cards are born inside a hidden hole at the stage centre and fly radially out of the screen.
// Card i: angle_i = ANGLE_OFFSET + i * 360/N + jitter; phase_i = frac(i * PHASE_STRIDE);
// it is born when `global` passes phase_i, then p = frac(global - phase_i); r = R0 + (R_MAX - R0) * p^TRAVEL_POW.
// Every px value is at a 1440px-wide screen and scales with UNIT = innerWidth / 1440.
// Used by CardScene (WebGL, animated) and SuperPowers (copy + reduced-motion ring). No three.js in here.
export const DRIVER: 'time' | 'scroll' = 'time' // what moves `global`: seconds since the section entered view, or scroll
export const N = 24 // cards in the burst (the other cards stay hidden until they join the ring)
export const LAP = 12 // s for one full trip once the intro has settled
export const INTRO_BOOST = 0.55 // extra trips packed into the intro, so the burst fills fast ...
export const INTRO_TAU = 0.6 // ... and eases into the steady LAP speed (s)
export const SCROLL_SECONDS = 6 // DRIVER 'scroll': the opening scroll plays this many seconds of the burst
export const PHASE_STRIDE = 0.381966 // golden-ratio phases: angular neighbours sit at different radii (the swirl)
// radii in vw. Everything a card looks like is a function of its CURRENT radius r only (single source of truth):
// t = clamp((r - R_HOLE) / (R_RING - R_HOLE)). r <= R_HOLE: invisible. t = 0: tiny, edge-on, blurred, faint, glowing.
// t = 1 (at R_RING): full size, facing the camera, sharp, flat. R_RING..R_MAX: drift on and fade out, then respawn.
export const R_HOLE_VW = 8 // empty centre
export const R_RING_VW = 20 // cards are fully formed here
export const R_MAX_VW = 30 // ... and gone by here (nothing reaches the left, right or bottom edge)
export const FADE_OUT_FROM = 0.4 // share of R_RING..R_MAX after which the fade-out starts
export const R0_VW = 2 // start radius: deep inside the hole
export const TRAVEL_POW = 1.3 // r = R0 + (R_MAX - R0) * p^TRAVEL_POW: a little slower near the hole
export const FEATHER = 30 // px, soft edge where a card is revealed as it crosses the rim
export const BASE_W_VW = 9 // every burst card's base width, in vw ...
export const SCALE_MIN = 0.25 // ... times this at the hole, 1 at R_RING ...
export const SCALE_MAX = 1.15 // ... and at most this at R_MAX: no card is ever more than 1.15x base
export const INTRO_STRIP_ALPHA = 0.4 // first 0.5 s: only faint strips (alpha capped) ...
export const INTRO_FULL_AT = 1.2 // ... reaching full alpha by this second
// warp near the hole: intensity = (1 - p)^2 * VELOCITY_FACTOR; at 0 the card is perfectly flat and sharp
export const VELOCITY_FACTOR = 1
export const SEGMENTS = 32 // plane segments per side
export const BEND_AMOUNT = 140 // px the card's ends lift at intensity 1
export const STRETCH = 0.6 // card gets this much longer along its travel at intensity 1
export const BLUR_LENGTH = 40 // px of directional smear at intensity 1
export const RGB_SPLIT = 10 // px between R, G and B along the travel at intensity 1
export const BLUR_SAMPLES = 10
export const START_ROT_Y = 80 // deg: nearly edge-on at the hole, facing the camera at R_RING
export const GLOW_COLOR = '#ffb45a' // warm light leaking from the slot onto the card edge nearest the hole
export const GLOW_WIDTH = 70 // px past the rim over which the glow fades out
export const ANGLE_OFFSET = -90 // deg, first card straight up
export const ANGLE_JITTER = 6 // +- deg per card
export const TILT = 20 // +- deg per-card tilt on top of facing outward
export const TUMBLE = 40 // deg the tilt turns over one trip, in the screen plane
// text over the cards: 'blend' = ink-blend + mix-blend-mode difference above the canvas (reads ink #1d1d1f on #f5f5f7,
// inverts over cards); 'under' = plain dark text below the canvas; 'over' = plain dark text above it
export const TEXT_MODE: 'blend' | 'under' | 'over' = 'blend'
// copy choreography, seconds after the section enters view
export const LETTER_STAGGER = 0.04 // per letter; each letter fades over 4 letters' time (the soft tail)
export const LINE_DELAY = 0.25 // line 2 starts this long after line 1
export const RIGHT_DELAY = 0.3 // the right block starts this long after the left block
export const STAIR_START = 1.2 // staircase lines rise from here ...
export const STAIR_GAP = 0.12 // ... one after another
// --------------------------------------------------------------------------------------------------------------------
// Live-tunable values (the dev panel writes into this object; CardScene and SuperPowers read it every frame / refresh)
export const TUNE = {
  blurStrength: 1, // x: motion smear = (screen speed - threshold) x 0.02 s x this
  blurThreshold: 260, // px/s of a card's own (smoothed) screen speed; below it the card is exactly sharp
  rgbSplit: 0.3, // R/B pulled apart by this share of the smear length
}
export const BLUR_EXPOSURE = 0.02 // s: how long a "shutter" each smear covers
export const BLUR_MAX = 90 // px on screen, cap
export const SPEED_SMOOTHING = 0.08 // s: time constant of the per-card speed filter

/** px at a 1440-wide screen -> px now */
export const unit = () => (typeof innerWidth === 'number' ? innerWidth : 1440) / 1440

export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const hash = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s) }
const frac = (x: number) => ((x % 1) + 1) % 1
const easeOutCubic = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3

/** burst clock: seconds since entering -> trips, fast during the intro, LAP speed after */
export const globalOf = (tt: number) => tt / LAP + INTRO_BOOST * (1 - Math.exp(-Math.max(0, tt) / INTRO_TAU))
/** deg, CSS sense (0 = right, y down) */
export const angleOf = (i: number) => ANGLE_OFFSET + (i * 360) / N + (hash(i, 1) * 2 - 1) * ANGLE_JITTER
/** deg: facing outward + the card's own tilt + the slow turn over its trip */
export const rotationOf = (i: number, p: number) => angleOf(i) + 90 + (hash(i, 2) * 2 - 1) * TILT + p * TUMBLE
/** this card's 0..1 trip position, or -1 if it has not been born yet */
export const progressOf = (i: number, global: number) => {
  const raw = global - frac(i * PHASE_STRIDE)
  return raw < 0 ? -1 : frac(raw)
}
/** px per vw for a viewport width */
const vw = (w: number) => w / 100
/** px, the card's radius on screen at trip position p (the only thing that moves) */
export const radiusOf = (p: number, w: number) => vw(w) * (R0_VW + (R_MAX_VW - R0_VW) * p ** TRAVEL_POW)
/** 0 at the hole rim .. 1 at R_RING */
export const formOf = (r: number, w: number) => Math.min(1, Math.max(0, (r - R_HOLE_VW * vw(w)) / ((R_RING_VW - R_HOLE_VW) * vw(w))))
/** 0 at R_RING .. 1 at R_MAX */
const beyondOf = (r: number, w: number) => Math.min(1, Math.max(0, (r - R_RING_VW * vw(w)) / ((R_MAX_VW - R_RING_VW) * vw(w))))
/** x base width: 0.25 at the rim, 1 at R_RING, up to 1.15 at R_MAX */
export const scaleOf = (r: number, w: number) => {
  const b = beyondOf(r, w)
  return b > 0 ? 1 + (SCALE_MAX - 1) * b : SCALE_MIN + (1 - SCALE_MIN) * formOf(r, w)
}
/** fades in from the rim (the shader's hole mask does the rim itself), out between FADE_OUT_FROM and R_MAX */
export const opacityOf = (r: number, w: number) => smooth(0, 0.35, formOf(r, w)) * (1 - smooth(FADE_OUT_FROM, 1, beyondOf(r, w)))
/** warp (bend, stretch, blur, RGB split, glow): strong at the rim, 0 once formed at R_RING */
export const intensityOf = (r: number, w: number) => (1 - formOf(r, w)) ** 2 * VELOCITY_FACTOR
/** deg about the card's own vertical axis: edge-on at the rim, facing the camera at R_RING */
export const openRotYOf = (r: number, w: number) => START_ROT_Y * (1 - easeOutCubic(formOf(r, w)))
/** px, hole radius on screen */
export const holeRadius = (w: number) => R_HOLE_VW * vw(w)
/** the travel direction in the card's own (y-up) plane, as an angle in deg */
export const travelInCardOf = (i: number, p: number) => rotationOf(i, p) - angleOf(i)
/** intro alpha cap: faint strips first, full by INTRO_FULL_AT */
export const introAlphaOf = (tt: number) => INTRO_STRIP_ALPHA + (1 - INTRO_STRIP_ALPHA) * smooth(0.5, INTRO_FULL_AT, tt)
