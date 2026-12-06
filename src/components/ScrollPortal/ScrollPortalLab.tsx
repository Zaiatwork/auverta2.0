'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import ScrollPortal from '@/src/components/ScrollPortal/ScrollPortal'
import type { ScrollPortalScene } from '@/src/components/ScrollPortal/types'
import { getLenis, ScrollTrigger } from '@/src/lib/motion'

interface PortalLabState {
  frameDepth: number
  perspective: number
  scrollLength: number
  frameRadius: number
  frameBorder: number
  scrub: number
  hold: number
  dim: number
}

const DEFAULTS: PortalLabState = {
  frameDepth: 1.4,
  perspective: 1050,
  scrollLength: 1.2,
  frameRadius: 8,
  frameBorder: 0,
  scrub: 0.5,
  hold: 0.1,
  dim: 0.5,
}

interface SliderSpec {
  key: keyof PortalLabState
  label: string
  min: number
  max: number
  step: number
  decimals: number
  unit?: string
}

const SLIDERS: SliderSpec[] = [
  { key: 'frameDepth', label: 'Frame Depth', min: 0.5, max: 2.5, step: 0.1, decimals: 1 },
  {
    key: 'perspective',
    label: 'Perspective',
    min: 400,
    max: 3000,
    step: 50,
    decimals: 0,
    unit: 'px',
  },
  {
    key: 'scrollLength',
    label: 'Scroll Length',
    min: 0.5,
    max: 3,
    step: 0.1,
    decimals: 1,
    unit: 'vh',
  },
  {
    key: 'frameRadius',
    label: 'Frame Radius',
    min: 0,
    max: 80,
    step: 1,
    decimals: 0,
    unit: 'px',
  },
  {
    key: 'frameBorder',
    label: 'Frame Border',
    min: 0,
    max: 8,
    step: 0.5,
    decimals: 1,
    unit: 'px',
  },
  { key: 'scrub', label: 'Scrub', min: 0, max: 1.2, step: 0.05, decimals: 2, unit: 's' },
  { key: 'hold', label: 'Hold', min: 0, max: 0.6, step: 0.05, decimals: 2 },
  { key: 'dim', label: 'Dim', min: 0, max: 1, step: 0.05, decimals: 2 },
]

interface DemoSceneSpec {
  id: string
  num: string
  title: string
  subtitle: string
  background: string
  accent: string
  cta: string
}

const DEMO_SCENES: DemoSceneSpec[] = [
  {
    id: 'depth-horizon',
    num: '01',
    title: 'Horizon Aperture',
    subtitle: 'Deep violet atmosphere opening directly into the focal plane.',
    background:
      'radial-gradient(circle at 22% 18%, rgba(168, 85, 247, 0.65), transparent 54%), linear-gradient(135deg, #1b1038 0%, #0d091d 55%, #07050f 100%)',
    accent: '#baff00',
    cta: 'Inspect depth',
  },
  {
    id: 'volt-corridor',
    num: '02',
    title: 'Acid Vector',
    subtitle: 'Calibrated contrast layers stepping forward on clean cubic easing.',
    background:
      'radial-gradient(circle at 80% 24%, rgba(186, 255, 0, 0.34), transparent 50%), linear-gradient(140deg, #102016 0%, #0c1317 55%, #090b10 100%)',
    accent: '#baff00',
    cta: 'Trace perspective',
  },
  {
    id: 'magenta-lens',
    num: '03',
    title: 'Darkroom Halation',
    subtitle: 'Controlled background dim keeps every queued frame readable behind glass.',
    background:
      'radial-gradient(circle at 30% 75%, rgba(255, 118, 224, 0.42), transparent 55%), linear-gradient(145deg, #2b102c 0%, #140b1c 58%, #0a070f 100%)',
    accent: '#ff76e0',
    cta: 'Tune hold curve',
  },
  {
    id: 'cobalt-chamber',
    num: '04',
    title: 'Optical Relay',
    subtitle: 'Scrubbed timeline locks smoothly to wheel, trackpad, and keyboard travel.',
    background:
      'radial-gradient(circle at 75% 70%, rgba(56, 189, 248, 0.38), transparent 52%), linear-gradient(135deg, #0c1f36 0%, #0b1222 55%, #070910 100%)',
    accent: '#38bdf8',
    cta: 'Test scrub lag',
  },
  {
    id: 'solstice-exit',
    num: '05',
    title: 'Release Plane',
    subtitle: 'The last scene settles flush and unpins directly into page controls.',
    background:
      'radial-gradient(circle at 50% 22%, rgba(251, 146, 60, 0.38), transparent 54%), linear-gradient(135deg, #27150d 0%, #140d14 58%, #0a0a0a 100%)',
    accent: '#fb923c',
    cta: 'Continue below',
  },
]

function SliderControl({
  spec,
  value,
  onChange,
}: {
  spec: SliderSpec
  value: number
  onChange: (val: number) => void
}) {
  const pct = ((value - spec.min) / (spec.max - spec.min)) * 100
  const ticks = [0, 25, 50, 75, 100]

  return (
    <label className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#16161a] px-3.5 py-3 text-white transition-colors hover:border-white/20">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-white/85">{spec.label}</span>
        <span className="font-mono text-[11px] text-lime tabular-nums">
          {value.toFixed(spec.decimals)}
          {spec.unit ?? ''}
        </span>
      </div>
      <div className="relative flex h-5 items-center">
        <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-violet"
            style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
          />
          {ticks.map((t) => (
            <span
              key={t}
              aria-hidden="true"
              style={{ left: `${t}%` }}
              className="absolute top-0 bottom-0 w-px bg-black/55"
            />
          ))}
        </div>
        <input
          type="range"
          min={spec.min}
          max={spec.max}
          step={spec.step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          style={{ left: `calc(${Math.max(0, Math.min(100, pct))}% - 6px)` }}
          className="pointer-events-none absolute h-3 w-3 rounded-full border border-white bg-white shadow"
        />
      </div>
    </label>
  )
}

export default function ScrollPortalLab() {
  const [state, setState] = useState<PortalLabState>(DEFAULTS)
  const [activeScene, setActiveScene] = useState(0)
  const [lastAction, setLastAction] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const panelRef = useRef<HTMLDivElement>(null)
  const savedPanelTopRef = useRef<number | null>(null)

  const capturePanelAnchor = () => {
    if (panelRef.current) {
      savedPanelTopRef.current = panelRef.current.getBoundingClientRect().top
    }
  }

  const updateField = <K extends keyof PortalLabState>(key: K, val: PortalLabState[K]) => {
    capturePanelAnchor()
    setState((prev) => ({ ...prev, [key]: val }))
  }

  const resetAll = () => {
    capturePanelAnchor()
    setState(DEFAULTS)
  }

  // Child ScrollPortal re-creates its ScrollTrigger in its own useEffect before this runs;
  // refreshing ScrollTrigger & resizing Lenis first lets us restore exact scrollY immediately.
  useEffect(() => {
    const savedTop = savedPanelTopRef.current
    if (savedTop === null || !panelRef.current) return
    savedPanelTopRef.current = null

    ScrollTrigger.refresh()
    const lenis = getLenis()
    if (lenis) {
      lenis.resize()
    }

    const currentTop = panelRef.current.getBoundingClientRect().top
    const delta = currentTop - savedTop
    if (Math.abs(delta) > 0.5) {
      const targetY = Math.max(0, window.scrollY + delta)
      window.scrollTo(0, targetY)
      if (lenis) {
        lenis.scrollTo(targetY, { immediate: true, force: true })
      }
      ScrollTrigger.update()
    }
  }, [state])

  const scenes: ScrollPortalScene[] = useMemo(
    () =>
      DEMO_SCENES.map((s) => ({
        id: s.id,
        label: s.title,
        background: s.background,
        accent: s.accent,
        content: (
          <div className="relative flex h-full w-full flex-col justify-between p-6 text-white sm:p-10 md:p-12">
            <div className="flex items-center justify-between gap-4">
              <span
                style={{ color: s.accent }}
                className="font-mono text-xs uppercase tracking-[0.2em]"
              >
                Scene {s.num}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">
                {s.num} / 05
              </span>
            </div>

            <div className="my-auto max-w-2xl">
              <span
                aria-hidden="true"
                className="block font-display text-[clamp(3.25rem,8vw,6.25rem)] font-extrabold leading-none tracking-[-0.04em] text-white/15"
              >
                {s.num}
              </span>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3.1rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-white">
                {s.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
                {s.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
              <button
                type="button"
                onClick={() => setLastAction(`${s.num} · ${s.title}`)}
                style={{ borderColor: s.accent }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border bg-black/35 px-5 py-2 font-mono text-xs uppercase tracking-[0.14em] text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-lime"
              >
                <span>{s.cta}</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
                Scroll or click behind frames
              </span>
            </div>
          </div>
        ),
      })),
    [],
  )

  const jsxSnippet = useMemo(() => {
    return [
      `<ScrollPortal`,
      `  scenes={scenes}`,
      `  frameDepth={${state.frameDepth}}`,
      `  perspective={${state.perspective}}`,
      `  scrollLength={${state.scrollLength}}`,
      `  frameRadius={${state.frameRadius}}`,
      `  frameBorder={${state.frameBorder}}`,
      `  scrub={${state.scrub}}`,
      `  hold={${state.hold}}`,
      `  dim={${state.dim}}`,
      `/>`,
    ].join('\n')
  }, [state])

  const handleCopyProps = async () => {
    try {
      await navigator.clipboard.writeText(jsxSnippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div data-surface="dark" className="min-h-screen bg-[#0A0A0A] text-white">
      <div className="pointer-events-none fixed top-4 left-5 z-50 flex items-center gap-3">
        <Link
          href="/"
          className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md transition-colors hover:border-lime hover:text-lime"
        >
          &larr; Auverta
        </Link>
        {lastAction && (
          <span className="pointer-events-none rounded-full border border-white/15 bg-black/60 px-3 py-1 font-mono text-[11px] text-lime backdrop-blur-md">
            Triggered: {lastAction}
          </span>
        )}
      </div>

      {/* Standalone 5-scene ScrollPortal */}
      <ScrollPortal
        scenes={scenes}
        frameDepth={state.frameDepth}
        perspective={state.perspective}
        scrollLength={state.scrollLength}
        frameRadius={state.frameRadius}
        frameBorder={state.frameBorder}
        scrub={state.scrub}
        hold={state.hold}
        dim={state.dim}
        dimColor="#0A0A0A"
        accent="rgba(255,255,255,0.18)"
        onSceneChange={setActiveScene}
      />

      {/* Customize panel released cleanly beneath the portal pin */}
      <section
        ref={panelRef}
        id="customize-panel"
        aria-label="Customize Scroll Portal"
        className="mx-auto max-w-[1180px] border-t border-white/10 px-5 py-12 md:px-8 md:py-16"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-white md:text-3xl">
            Customize
          </h1>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 font-mono text-xs uppercase tracking-[0.12em] text-white transition-colors hover:border-white/40"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Reset</span>
          </button>
        </div>

        {/* 3-Column Soft-Ringed Rounded Panel */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#111114] p-4 ring-1 ring-white/[0.04] sm:grid-cols-2 lg:grid-cols-3 md:p-5">
          {SLIDERS.map((spec) => (
            <SliderControl
              key={spec.key}
              spec={spec}
              value={state[spec.key]}
              onChange={(val) => updateField(spec.key, val)}
            />
          ))}
          <div aria-hidden="true" className="hidden lg:block" />
        </div>

        {/* Copy props button below panel */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleCopyProps}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-violet px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-lime"
          >
            <span>{copied ? 'Copied JSX props' : 'Copy props'}</span>
          </button>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
            Active scene: 0{activeScene + 1} / 05
          </span>
        </div>

        {/* Extra release space below panel to confirm smooth unpinned scrolling */}
        <div className="mt-16 border-t border-white/10 pt-8 text-xs text-white/45">
          Scroll Portal released cleanly into standard page flow.
        </div>
      </section>
    </div>
  )
}
