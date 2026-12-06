// Visible marker for facts the owner has not supplied yet (clients, results, prices). See content/PLACEHOLDERS.md.
export function Placeholder({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-dashed px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
        dark ? 'border-white/40 text-white/75' : 'border-night/35 text-night/65'
      }`}
    >
      {children}
      <span className={dark ? 'text-lime' : 'text-violet'}>(placeholder)</span>
    </span>
  )
}
