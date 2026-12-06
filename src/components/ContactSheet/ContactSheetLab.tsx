'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import ContactSheet, { type ContactSheetHandle } from '@/src/components/ContactSheet/ContactSheet'

type PresetName = 'Warp' | 'Stream' | 'Custom'

interface LabState {
  preset: PresetName
  backgroundColor: string
  borderColor: string
  count: number
  speed: number
  rush: number
  spiral: number
  blankArea: number
  size: number
  sizeVariance: number
  aspect: number
  radius: number
  border: number
  rim: number
  roll: number
  develop: number
  shadow: number
  edgeFade: number
  hoverSlow: number
  catchOnHover: boolean
  draggable: boolean
  wheel: boolean
  captions: boolean
  paused: boolean
}

const STREAM_VALUES: Omit<LabState, 'preset'> = {
  backgroundColor: '#0A0A0A',
  borderColor: '#FFFFFF',
  count: 18,
  speed: 0.1,
  rush: 0.35,
  spiral: 0,
  blankArea: 0.2,
  size: 0.17,
  sizeVariance: 0.25,
  aspect: 0.8,
  radius: 12,
  border: 0,
  rim: 0.12,
  roll: 0,
  develop: 0.85,
  shadow: 0.5,
  edgeFade: 0.35,
  hoverSlow: 0.6,
  catchOnHover: true,
  draggable: true,
  wheel: true,
  captions: true,
  paused: false,
}

const WARP_VALUES: Omit<LabState, 'preset'> = {
  backgroundColor: '#0A0A0A',
  borderColor: '#FFFFFF',
  count: 56,
  speed: 0.22,
  rush: 0.85,
  spiral: 0,
  blankArea: 0.1,
  size: 0.17,
  sizeVariance: 0.35,
  aspect: 0.8,
  radius: 6,
  border: 0,
  rim: 0.37,
  roll: 0,
  develop: 0.5,
  shadow: 0.5,
  edgeFade: 0.53,
  hoverSlow: 0.6,
  catchOnHover: false,
  draggable: true,
  wheel: true,
  captions: true,
  paused: false,
}

const DEFAULTS: LabState = {
  preset: 'Warp',
  ...WARP_VALUES,
}

const PRESETS: Record<'Warp' | 'Stream', Omit<LabState, 'preset'>> = {
  Warp: WARP_VALUES,
  Stream: STREAM_VALUES,
}

function matchesPreset(s: LabState, p: Omit<LabState, 'preset'>): boolean {
  return (
    s.backgroundColor.toLowerCase() === p.backgroundColor.toLowerCase() &&
    s.borderColor.toLowerCase() === p.borderColor.toLowerCase() &&
    s.count === p.count &&
    s.speed === p.speed &&
    s.rush === p.rush &&
    s.spiral === p.spiral &&
    s.blankArea === p.blankArea &&
    s.size === p.size &&
    s.sizeVariance === p.sizeVariance &&
    s.aspect === p.aspect &&
    s.radius === p.radius &&
    s.border === p.border &&
    s.rim === p.rim &&
    s.roll === p.roll &&
    s.develop === p.develop &&
    s.shadow === p.shadow &&
    s.edgeFade === p.edgeFade &&
    s.hoverSlow === p.hoverSlow &&
    s.catchOnHover === p.catchOnHover &&
    s.draggable === p.draggable &&
    s.wheel === p.wheel &&
    s.captions === p.captions &&
    s.paused === p.paused
  )
}

function resolvePreset(s: LabState): PresetName {
  if (matchesPreset(s, WARP_VALUES)) return 'Warp'
  if (matchesPreset(s, STREAM_VALUES)) return 'Stream'
  return 'Custom'
}

interface SliderSpec {
  key: keyof Pick<
    LabState,
    | 'count'
    | 'speed'
    | 'rush'
    | 'spiral'
    | 'blankArea'
    | 'size'
    | 'sizeVariance'
    | 'aspect'
    | 'radius'
    | 'border'
    | 'rim'
    | 'roll'
    | 'develop'
    | 'shadow'
    | 'edgeFade'
    | 'hoverSlow'
  >
  label: string
  min: number
  max: number
  step: number
  decimals: number
  unit?: string
}

const SLIDERS: SliderSpec[] = [
  { key: 'count', label: 'Count', min: 1, max: 96, step: 1, decimals: 0 },
  { key: 'speed', label: 'Speed', min: -0.5, max: 0.5, step: 0.01, decimals: 2 },
  { key: 'rush', label: 'Rush', min: 0, max: 1, step: 0.01, decimals: 2 },
  { key: 'spiral', label: 'Spiral', min: -1, max: 1, step: 0.05, decimals: 2 },
  { key: 'blankArea', label: 'Blank Area', min: 0, max: 0.7, step: 0.01, decimals: 2 },
  { key: 'size', label: 'Size', min: 0.05, max: 0.5, step: 0.01, decimals: 3 },
  { key: 'sizeVariance', label: 'Size Variance', min: 0, max: 0.8, step: 0.01, decimals: 2 },
  { key: 'aspect', label: 'Aspect', min: 0.5, max: 2, step: 0.05, decimals: 2 },
  { key: 'radius', label: 'Radius', min: 0, max: 32, step: 1, decimals: 0, unit: 'px' },
  { key: 'border', label: 'Border', min: 0, max: 0.2, step: 0.005, decimals: 3 },
  { key: 'rim', label: 'Rim', min: 0, max: 0.6, step: 0.01, decimals: 2 },
  { key: 'roll', label: 'Roll', min: 0, max: 45, step: 0.5, decimals: 1, unit: '°' },
  { key: 'develop', label: 'Develop', min: 0, max: 1, step: 0.01, decimals: 2 },
  { key: 'shadow', label: 'Shadow', min: 0, max: 1, step: 0.01, decimals: 2 },
  { key: 'edgeFade', label: 'Edge Fade', min: 0, max: 1, step: 0.01, decimals: 2 },
  { key: 'hoverSlow', label: 'Hover Slow', min: 0, max: 1, step: 0.01, decimals: 2 },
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

function ToggleControl({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (val: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#16161a] px-3.5 py-3 text-left text-white transition-colors hover:border-white/20 focus-visible:outline-2 focus-visible:outline-lime"
    >
      <span className="text-xs font-medium text-white/85">{label}</span>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          checked ? 'border-lime bg-lime' : 'border-white/20 bg-white/10'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full transition-transform ${
            checked ? 'translate-x-5.5 bg-night' : 'translate-x-1 bg-white/75'
          }`}
        />
      </span>
    </button>
  )
}

export default function ContactSheetLab() {
  const sheetRef = useRef<ContactSheetHandle>(null)
  const [state, setState] = useState<LabState>(DEFAULTS)
  const [copied, setCopied] = useState(false)

  const applyPreset = (name: PresetName) => {
    if (name === 'Custom') return
    setState({
      ...PRESETS[name],
      preset: name,
    })
  }

  const updateField = <K extends keyof Omit<LabState, 'preset'>>(
    key: K,
    val: LabState[K],
  ) => {
    setState((prev) => {
      const next = { ...prev, [key]: val }
      return { ...next, preset: resolvePreset(next) }
    })
  }

  const resetAll = () => {
    setState(DEFAULTS)
  }

  const jsxSnippet = useMemo(() => {
    const lines = [
      `<ContactSheet`,
      `  count={${state.count}}`,
      `  speed={${state.speed}}`,
      `  rush={${state.rush}}`,
      `  spiral={${state.spiral}}`,
      `  blankArea={${state.blankArea}}`,
      `  size={${state.size}}`,
      `  sizeVariance={${state.sizeVariance}}`,
      `  aspect={${state.aspect}}`,
      `  radius={${state.radius}}`,
      `  border={${state.border}}`,
      `  borderColor="${state.borderColor}"`,
      `  rim={${state.rim}}`,
      `  roll={${state.roll}}`,
      `  develop={${state.develop}}`,
      `  edgeFade={${state.edgeFade}}`,
      `  shadow={${state.shadow}}`,
      `  hoverSlow={${state.hoverSlow}}`,
      `  catchOnHover={${state.catchOnHover}}`,
      `  draggable={${state.draggable}}`,
      `  wheel={${state.wheel}}`,
      `  captions={${state.captions}}`,
      `  backgroundColor="${state.backgroundColor}"`,
      `  paused={${state.paused}}`,
      `/>`,
    ]
    return lines.join('\n')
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
      {/* Top 70vh live stage */}
      <div className="relative h-[70vh] min-h-[420px] w-full border-b border-white/10">
        <div className="pointer-events-none absolute top-4 left-5 z-20 flex items-center gap-3">
          <Link
            href="/"
            className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 backdrop-blur-md transition-colors hover:border-lime hover:text-lime"
          >
            &larr; Auverta
          </Link>
        </div>

        <ContactSheet
          ref={sheetRef}
          count={state.count}
          speed={state.speed}
          rush={state.rush}
          spiral={state.spiral}
          blankArea={state.blankArea}
          size={state.size}
          sizeVariance={state.sizeVariance}
          aspect={state.aspect}
          radius={state.radius}
          border={state.border}
          borderColor={state.borderColor}
          rim={state.rim}
          roll={state.roll}
          develop={state.develop}
          edgeFade={state.edgeFade}
          shadow={state.shadow}
          hoverSlow={state.hoverSlow}
          catchOnHover={state.catchOnHover}
          draggable={state.draggable}
          wheel={state.wheel}
          captions={state.captions}
          backgroundColor={state.backgroundColor}
          paused={state.paused}
        />
      </div>

      {/* Controls section */}
      <div className="mx-auto max-w-[1180px] px-5 py-10 md:px-8">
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

        {/* 3-Column Rounded Customize Panel matching exact control order */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#111114] p-4 ring-1 ring-white/[0.04] sm:grid-cols-2 lg:grid-cols-3 md:p-5">
          {/* Row 1: Preset, Background, Border Color */}
          <label className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#16161a] px-3.5 py-2.5 text-white">
            <span className="text-xs font-medium text-white/85">Preset</span>
            <select
              value={state.preset}
              onChange={(e) => applyPreset(e.target.value as PresetName)}
              className="rounded-lg border border-white/15 bg-[#0A0A0A] px-2.5 py-1 text-xs font-medium text-white focus-visible:outline-2 focus-visible:outline-lime"
            >
              <option value="Warp">Warp</option>
              <option value="Stream">Stream</option>
              {state.preset === 'Custom' && <option value="Custom">Custom</option>}
            </select>
          </label>

          <label className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#16161a] px-3.5 py-2.5 text-white">
            <span className="text-xs font-medium text-white/85">Background</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase text-white/65">
                {state.backgroundColor}
              </span>
              <input
                type="color"
                value={state.backgroundColor}
                onChange={(e) => updateField('backgroundColor', e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
              />
            </span>
          </label>

          <label className="flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#16161a] px-3.5 py-2.5 text-white">
            <span className="text-xs font-medium text-white/85">Border Color</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] uppercase text-white/65">
                {state.borderColor}
              </span>
              <input
                type="color"
                value={state.borderColor}
                onChange={(e) => updateField('borderColor', e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-white/15 bg-transparent"
              />
            </span>
          </label>

          {/* Rows 2-7 sliders + first 2 toggles */}
          {SLIDERS.map((spec) => (
            <SliderControl
              key={spec.key}
              spec={spec}
              value={state[spec.key]}
              onChange={(val) => updateField(spec.key, val)}
            />
          ))}

          {/* Remaining 5 toggles in exact order */}
          <ToggleControl
            label="Catch On Hover"
            checked={state.catchOnHover}
            onChange={(val) => updateField('catchOnHover', val)}
          />
          <ToggleControl
            label="Draggable"
            checked={state.draggable}
            onChange={(val) => updateField('draggable', val)}
          />
          <ToggleControl
            label="Wheel"
            checked={state.wheel}
            onChange={(val) => updateField('wheel', val)}
          />
          <ToggleControl
            label="Captions"
            checked={state.captions}
            onChange={(val) => updateField('captions', val)}
          />
          <ToggleControl
            label="Paused"
            checked={state.paused}
            onChange={(val) => updateField('paused', val)}
          />
        </div>

        {/* Copy props button below panel */}
        <div className="mt-5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleCopyProps}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-violet px-6 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-lime"
          >
            <span>{copied ? 'Copied JSX props' : 'Copy props'}</span>
          </button>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
            Preset: {state.preset} &middot; {state.count} frames
          </span>
        </div>
      </div>
    </div>
  )
}
