'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

export type JourneyPhase = 'Intro' | 'Stream' | 'Crossover' | 'Portal'
export type TimelinePhaseKey = 'intro' | 'stream' | 'crossover' | 'portal'

export interface TimelinePhaseMarker {
  id: TimelinePhaseKey
  label: JourneyPhase
  startScreen: number
  ratio: number
}

export interface DebugOverlayMetrics {
  scrollProgress: number
  timelineScreens: number
  totalScreens: number
  viewportHeight: number
  activeSceneIndex: number
  sceneCount: number
  activeSceneTitle: string
  enterProgress: number
  portalProgress: number
  frameDeltaMs: number
  phase: JourneyPhase
  markers?: TimelinePhaseMarker[]
}

export interface DebugOverlayHandle {
  update: (metrics: DebugOverlayMetrics) => void
  setLoggingEnabled?: (enabled: boolean) => void
}

interface DebugOverlayProps {
  initialViewportHeight: number
  initialTotalScreens: number
  initialSceneTitle: string
  initialMarkers: TimelinePhaseMarker[]
  sceneCount: number
  activeSceneIndex: number
  onJumpToPhase?: (phase: TimelinePhaseKey) => void
  onToggleLogging?: (enabled: boolean) => void
}

const PHASE_STYLES: Record<JourneyPhase, string> = {
  Intro: 'border-white/25 bg-white/10 text-white/85',
  Stream: 'border-violet/60 bg-violet/25 text-white',
  Crossover: 'border-pink/60 bg-pink/25 text-white',
  Portal: 'border-lime/60 bg-lime/20 text-lime',
}

const MARKER_ACCENTS: Record<TimelinePhaseKey, string> = {
  intro: 'bg-white/75',
  stream: 'bg-violet',
  crossover: 'bg-pink',
  portal: 'bg-lime',
}

const DebugOverlay = forwardRef<DebugOverlayHandle, DebugOverlayProps>(function DebugOverlay(
  {
    initialViewportHeight,
    initialTotalScreens,
    initialSceneTitle,
    initialMarkers,
    sceneCount,
    activeSceneIndex,
    onJumpToPhase,
    onToggleLogging,
  },
  ref,
) {
  const [collapsed, setCollapsed] = useState(false)
  const [loggingEnabled, setLoggingEnabled] = useState(
    () => process.env.NODE_ENV !== 'production',
  )
  const [markers, setMarkers] = useState<TimelinePhaseMarker[]>(initialMarkers)

  const progressTextRef = useRef<HTMLSpanElement>(null)
  const screensTextRef = useRef<HTMLSpanElement>(null)
  const frameDeltaTextRef = useRef<HTMLSpanElement>(null)
  const progressBarRef = useRef<HTMLSpanElement>(null)
  const viewportTextRef = useRef<HTMLSpanElement>(null)
  const sceneTextRef = useRef<HTMLSpanElement>(null)
  const blendTextRef = useRef<HTMLSpanElement>(null)
  const phaseBadgeRef = useRef<HTMLSpanElement>(null)
  const markerDotRefs = useRef<Record<string, HTMLSpanElement | null>>({})

  const latestRef = useRef<DebugOverlayMetrics>({
    scrollProgress: 0,
    timelineScreens: 0,
    totalScreens: initialTotalScreens,
    viewportHeight: initialViewportHeight,
    activeSceneIndex,
    sceneCount,
    activeSceneTitle: initialSceneTitle,
    enterProgress: 0,
    portalProgress: 0,
    frameDeltaMs: 16.7,
    phase: 'Intro',
    markers: initialMarkers,
  })

  const paintDom = (m: DebugOverlayMetrics) => {
    const pct = Math.max(0, Math.min(100, m.scrollProgress * 100))

    if (progressTextRef.current) {
      progressTextRef.current.textContent = `${m.scrollProgress.toFixed(3)} (${pct.toFixed(1)}%)`
    }
    if (screensTextRef.current) {
      screensTextRef.current.textContent = `${m.timelineScreens.toFixed(2)} / ${m.totalScreens.toFixed(2)} vh`
    }
    if (frameDeltaTextRef.current) {
      frameDeltaTextRef.current.textContent = `${m.frameDeltaMs.toFixed(1)}ms`
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${pct.toFixed(2)}%`
    }
    if (viewportTextRef.current) {
      viewportTextRef.current.textContent = `${Math.round(m.viewportHeight)}px`
    }
    if (sceneTextRef.current) {
      const num = String(m.activeSceneIndex + 1).padStart(2, '0')
      const tot = String(m.sceneCount).padStart(2, '0')
      sceneTextRef.current.textContent = `${num}/${tot} · ${m.activeSceneTitle}`
    }
    if (blendTextRef.current) {
      blendTextRef.current.textContent = `enter ${m.enterProgress.toFixed(2)} · portal ${m.portalProgress.toFixed(2)}`
    }
    if (phaseBadgeRef.current) {
      phaseBadgeRef.current.textContent = m.phase
      phaseBadgeRef.current.className = `rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${PHASE_STYLES[m.phase]}`
    }

    const activePhaseKey = m.phase.toLowerCase()
    Object.entries(markerDotRefs.current).forEach(([key, dot]) => {
      if (!dot) return
      const isCurrent = key === activePhaseKey
      dot.style.transform = isCurrent ? 'scaleY(1.5)' : 'scaleY(1)'
      dot.style.opacity = isCurrent ? '1' : '0.65'
    })
  }

  useImperativeHandle(
    ref,
    () => ({
      update: (metrics: DebugOverlayMetrics) => {
        if (metrics.markers && metrics.markers !== latestRef.current.markers) {
          setMarkers(metrics.markers)
        }
        latestRef.current = metrics
        paintDom(metrics)
      },
    }),
    [],
  )

  useEffect(() => {
    setMarkers(initialMarkers)
  }, [initialMarkers])

  useEffect(() => {
    if (!collapsed) {
      paintDom(latestRef.current)
    }
  }, [collapsed, markers])

  const handleToggleLogging = () => {
    const next = !loggingEnabled
    setLoggingEnabled(next)
    onToggleLogging?.(next)
  }

  return (
    <aside
      aria-label="Powers Journey debug overlay"
      data-testid="powers-debug-overlay"
      className="pointer-events-none absolute top-4 left-4 z-40 max-w-[310px] md:top-auto md:bottom-8 md:left-5"
    >
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-lime shadow-lg backdrop-blur-md transition-colors hover:border-lime focus-visible:outline-2 focus-visible:outline-lime"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
          <span>Debug</span>
        </button>
      ) : (
        <div className="pointer-events-auto w-[294px] rounded-xl border border-white/15 bg-black/85 p-3.5 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/80">
                Journey Debug
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleLogging}
                aria-pressed={loggingEnabled}
                title="Toggle console phase timing logs"
                className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                  loggingEnabled
                    ? 'border-lime/50 bg-lime/15 text-lime'
                    : 'border-white/15 text-white/45 hover:text-white/75'
                }`}
              >
                Log
              </button>
              <span
                ref={phaseBadgeRef}
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${PHASE_STYLES.Intro}`}
              >
                Intro
              </span>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Minimize debug overlay"
                className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/60 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-lime"
              >
                &minus;
              </button>
            </div>
          </div>

          <dl className="mt-2.5 space-y-2 font-mono text-[11px]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-white/55">Scroll Progress</dt>
                <dd className="text-lime tabular-nums">
                  <span ref={progressTextRef}>0.000 (0.0%)</span>
                </dd>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-white/50">
                <span ref={frameDeltaTextRef} className="tabular-nums">
                  16.7ms
                </span>
                <span ref={screensTextRef} className="tabular-nums">
                  0.00 / {initialTotalScreens.toFixed(2)} vh
                </span>
              </div>

              {/* Discrete phase markers along the timeline progress rail */}
              <div className="relative mt-2 pt-2.5 pb-1">
                <div className="relative h-1.5 w-full rounded-full bg-white/10">
                  <span
                    ref={progressBarRef}
                    style={{ width: '0%' }}
                    className="block h-full rounded-full bg-lime/90"
                  />
                  {markers.map((marker) => (
                    <button
                      key={marker.id}
                      type="button"
                      onClick={() => onJumpToPhase?.(marker.id)}
                      title={`Jump to '${marker.id}' (${marker.startScreen.toFixed(2)}vh)`}
                      style={{ left: `${(marker.ratio * 100).toFixed(2)}%` }}
                      className="group absolute -top-2 -translate-x-1/2 px-1 py-0.5 focus-visible:outline-1 focus-visible:outline-lime"
                    >
                      <span
                        ref={(el) => {
                          markerDotRefs.current[marker.id] = el
                        }}
                        className={`block h-3.5 w-0.5 rounded-full transition-transform ${MARKER_ACCENTS[marker.id]}`}
                      />
                    </button>
                  ))}
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-1 text-[9px] uppercase tracking-[0.08em]">
                  {markers.map((marker) => (
                    <button
                      key={marker.id}
                      type="button"
                      onClick={() => onJumpToPhase?.(marker.id)}
                      className="rounded px-1 py-0.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {marker.id} {marker.startScreen.toFixed(2)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
              <dt className="text-white/55">Viewport Height</dt>
              <dd className="text-white tabular-nums">
                <span ref={viewportTextRef}>{Math.round(initialViewportHeight)}px</span>
              </dd>
            </div>

            <div className="border-t border-white/10 pt-2">
              <div className="flex items-center justify-between gap-2">
                <dt className="shrink-0 text-white/55">Active Scene</dt>
                <dd className="truncate text-right text-white tabular-nums">
                  <span ref={sceneTextRef}>
                    {String(activeSceneIndex + 1).padStart(2, '0')}/
                    {String(sceneCount).padStart(2, '0')} · {initialSceneTitle}
                  </span>
                </dd>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-white/50">
                <span>Blend State</span>
                <span ref={blendTextRef} className="tabular-nums">
                  enter 0.00 · portal 0.00
                </span>
              </div>
            </div>
          </dl>
        </div>
      )}
    </aside>
  )
})

export default DebugOverlay
