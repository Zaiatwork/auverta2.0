import Link from 'next/link'

// Auverta nav link: on hover/focus a lime underline sweeps in from the left (the same mark as the MaskReveal
// headings) and leaves to the right. CSS only; reduced motion: the underline just appears.
export default function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href}
      className="group relative flex h-btn-h items-center text-nav font-medium text-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night">
      {label}
      <span aria-hidden
        className="absolute inset-x-0 bottom-[0.55rem] h-[2px] origin-right scale-x-0 rounded-pill bg-lime transition-[scale] duration-(--duration-base) ease-out-expo group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none" />
    </Link>
  )
}
