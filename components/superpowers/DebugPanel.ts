// DEV ONLY: sliders for the card motion (lil-gui) and a live counter. SuperPowers imports this behind
// process.env.NODE_ENV !== 'production', so the production build drops it and lil-gui with it. Values write straight into
// TUNE (burst.ts): burst, capture and blur values apply next frame; ring values re-record the timeline (onRing).
import GUI from 'lil-gui'
import { N, TUNE } from './burst'

type Stats = { inFlight: number; inRing: number; visible: number }

export default function openDebugPanel(onRing: () => void, stats: () => Stats | undefined) {
  const gui = new GUI({ title: 'Super Powers cards (dev only)' })
  const count = { inFlight: 0, inRing: 0, visible: 0 }
  const counter = gui.addFolder('Counter (cards on screen)')
  counter.add(count, 'inFlight').name('in flight').disable().listen()
  counter.add(count, 'inRing').name('in ring').disable().listen()
  counter.add(count, 'visible').name('total visible').disable().listen()
  const tick = setInterval(() => Object.assign(count, stats() ?? count), 200)

  const burst = gui.addFolder('Burst')
  burst.add(TUNE, 'visibleDesktop', 4, N, 1).name('visible at once (desktop)')
  burst.add(TUNE, 'visibleMobile', 2, N, 1).name('visible at once (<768px)')
  burst.add(TUNE, 'endDist', 0.5, 2.5, 0.05).name('end distance x half-diag')
  burst.add(TUNE, 'life', 1, 8, 0.1).name('trip time s (speed)')
  burst.add(TUNE, 'midSpeed', 0.05, 1, 0.01).name('mid-screen speed (x avg)')
  const cap = gui.addFolder('Capture into the ring (timeline units)')
  cap.add(TUNE, 'captureStart', 0, 1.6, 0.01).name('capture start')
  cap.add(TUNE, 'captureEnd', 0.2, 1.7, 0.01).name('capture end')
  cap.add(TUNE, 'captureStagger', 0, 1, 0.01).name('capture stagger')
  const blur = gui.addFolder('Motion blur')
  blur.add(TUNE, 'blurStrength', 0, 3, 0.05).name('blur strength')
  blur.add(TUNE, 'blurThreshold', 0, 1500, 10).name('speed threshold px/s')
  blur.add(TUNE, 'rgbSplit', 0, 1, 0.01).name('RGB split')
  blur.add(TUNE, 'flightBlurMax', 0, 80, 1).name('hole + edge smear px')
  const ring = gui.addFolder('Ring (re-records the scroll timeline)')
  ring.add(TUNE, 'ringTilt', -45, 0, 1).name('tilt deg').onFinishChange(onRing)
  ring.add(TUNE, 'ringRadius', 0.8, 3, 0.05).name('radius x card width').onFinishChange(onRing)
  ring.add(TUNE, 'ringSpacing', 4, 12, 0.25).name('spacing deg').onFinishChange(onRing)
  ring.add(TUNE, 'pageCurl', 0, 0.6, 0.01).name('page curl').onFinishChange(onRing)
  gui.close()
  return () => { clearInterval(tick); gui.destroy() }
}
