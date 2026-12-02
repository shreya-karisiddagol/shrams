export default function PageHeader({ eyebrow, title, subtitle, actions, children }) {
  return (
    <div className="relative flex flex-col gap-4 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="eyebrow mb-2.5">
            <span className="h-1 w-1 rounded-full bg-primary-500 shadow-[0_0_10px_rgba(246,206,134,0.8)]" />
            {eyebrow}
          </p>
        )}
        <h1 className="page-title truncate">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-primary-500/35 via-white/[0.06] to-transparent" />
    </div>
  )
}
