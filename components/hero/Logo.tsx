import Link from 'next/link'
import LogoMark from './LogoMark'

// Header logo. data-header-logo: the LogoPreloader flies to this element and hides it only while it runs.
export default function Logo() {
  return (
    <Link href="/" aria-label="Auverta home" data-header-logo className="relative block h-[30.773px] w-[190px]">
      <LogoMark />
    </Link>
  )
}
