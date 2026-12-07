import ScrollPortalLab from '@/src/components/ScrollPortal/ScrollPortalLab'

export const metadata = {
  title: 'Scroll Portal Lab',
  description: 'Interactive 3D Scroll Portal demo and configuration playground.',
  robots: { index: false }, // internal tuning playground, not a public page
}

export default function ScrollPortalLabPage() {
  return <ScrollPortalLab />
}
