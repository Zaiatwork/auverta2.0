import type { Metadata } from 'next'
import ReelArc from './ReelArc'
import PillWord from './PillWord'
import MagnetAuva from './MagnetAuva'

// LAB: three hero concepts built from MotionSites references, with Auverta copy, colours and images. Not linked.
export const metadata: Metadata = { title: 'Lab: hero', robots: { index: false, follow: false } }

const Tag = ({ id, text }: { id: string; text: string }) => (
  <p id={id} className="sticky top-0 z-30 bg-night px-4 py-2 text-xs text-white">LAB · {text} · the live hero is unchanged</p>
)

export default function HeroLab() {
  return (
    <main>
      <Tag id="a" text="A: Reel arc (MotionSites Reelmark): drifting curved card row, drag it" />
      <ReelArc />
      <Tag id="b" text="B: Pill word (MotionSites Wild Pill): the line between GRO and WTH opens into a window" />
      <PillWord />
      <Tag id="c" text="C: Magnet Auva (MotionSites 3D Jack): move the mouse, Auva and the tiles follow" />
      <MagnetAuva />
    </main>
  )
}
