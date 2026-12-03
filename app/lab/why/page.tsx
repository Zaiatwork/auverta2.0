import type { Metadata } from 'next'
import Manifesto from './Manifesto'
import StackCards from './StackCards'
import GiantTrail from './GiantTrail'

// LAB: three "Why Auverta" concepts from MotionSites techniques, Auverta copy/colours/images. Not linked.
export const metadata: Metadata = { title: 'Lab: why Auverta', robots: { index: false, follow: false } }

const Tag = ({ id, text }: { id: string; text: string }) => (
  <p id={id} className="bg-black px-4 py-2 text-xs text-white">LAB · {text} · the live section is unchanged</p>
)

export default function WhyLab() {
  return (
    <main>
      <Tag id="a" text="A: Manifesto (MotionSites Orvante): words fill to white as you scroll, services panel below" />
      <Manifesto />
      <Tag id="b" text="B: Stacking cards: heading pinned left, the four services deal in and stack" />
      <StackCards />
      <Tag id="c" text="C: Giant words + image trail: move the mouse over ONE ROOF" />
      <GiantTrail />
    </main>
  )
}
