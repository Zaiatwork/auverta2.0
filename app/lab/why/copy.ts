// LAB: the live "Why Auverta" copy (DRAFT in components/EdgeScene.tsx) plus the four services. Nothing new is claimed.
import { SUPER_POWERS } from '@/content/superPowers'
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const HEAD = ['Why Auverta', 'One roof', 'Zero juggling']
export const STATEMENT = 'One team, one system. We turn bold ideas into brands, sites and content that grow your business.'
export const ACCENT = ['bold', 'ideas']
export const SERVICES = SUPER_POWERS.map((s) => ({ title: s.title.join(' '), text: s.text, href: s.href, img: `${BASE}/images/super-power/${s.imgs[0]}` }))
export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** 0..1 while `el`'s top travels from `start` to `end` (fractions of the viewport height, 1 = bottom edge) */
export const progressOf = (el: HTMLElement, start = 1, end = 0) =>
  Math.min(1, Math.max(0, (start * innerHeight - el.getBoundingClientRect().top) / ((start - end) * innerHeight)))
