import ContactSheetLab from '@/src/components/ContactSheet/ContactSheetLab'

export const metadata = {
  title: 'Contact Sheet Lab',
  description: 'Interactive darkroom Contact Sheet simulation and parameter playground.',
  robots: { index: false }, // internal tuning playground, not a public page
}

export default function ContactSheetLabPage() {
  return <ContactSheetLab />
}
