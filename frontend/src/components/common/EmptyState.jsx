export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div className="pointer-events-none absolute left-1/2 top-10 h-40 w-40 -translate-x-1/2 rounded-full bg-primary-500/[0.06] blur-3xl" />
      {Icon && (
        <div className="relative mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-white/[0.08] bg-ink-800 text-mist-400">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.06] to-transparent" />
          <Icon className="relative h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-base font-semibold text-mist-50">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-mist-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
