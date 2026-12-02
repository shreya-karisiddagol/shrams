export default function CelestialBanner({ eyebrow, title, description, metrics = [], action }) {
  return (
    <section className="celestial-panel animate-fade-up p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 surface-grid opacity-30" />
      <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-primary-500/[0.14] blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-80 rounded-full bg-warden-500/[0.07] blur-[110px]" />
      <div className="orbit-ring -right-32 -top-40 h-[380px] w-[380px] opacity-60" />

      <div className="relative grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end">
        <div>
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h2 className="celestial-serif max-w-xl text-[38px] font-medium leading-[1.02] tracking-tight text-mist-50 sm:text-[46px]">
            {title}
          </h2>
          {description && (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist-400">{description}</p>
          )}
          {action && <div className="mt-6 flex flex-wrap gap-3">{action}</div>}
        </div>

        {metrics.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            {metrics.map(({ label, value, sub, tone = 'text-primary-600' }) => (
              <div
                key={label}
                className="rounded-xl border border-white/[0.07] bg-ink-950/35 px-4 py-3.5 backdrop-blur-sm"
              >
                <p className={`numeric text-2xl ${tone}`}>{value ?? '—'}</p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-mist-500">{label}</p>
                {sub && <p className="mt-1 truncate text-[10px] text-mist-600">{sub}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
