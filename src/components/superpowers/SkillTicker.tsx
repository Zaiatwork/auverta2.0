// Endless row of the skills behind every service. The list is doubled so the -50% marquee loops seamlessly.
export function SkillTicker({ skills }: { skills: string[] }) {
  const row = [...skills, ...skills]
  return (
    <div className="auverta-marquee-wrap overflow-hidden py-6" aria-label="Skills we use">
      <ul className="auverta-marquee-track motion-reduce:[animation:none]">
        {row.map((s, i) => (
          <li
            key={`${s}-${i}`}
            aria-hidden={i >= skills.length}
            className="flex items-center gap-8 whitespace-nowrap pr-8 font-display text-[clamp(26px,3vw,44px)] font-extrabold uppercase tracking-[-0.04em] text-night"
          >
            {s}
            <span aria-hidden className="text-violet">&#10022;</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
