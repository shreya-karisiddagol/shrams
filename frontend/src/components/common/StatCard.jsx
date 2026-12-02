import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline'

export default function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  iconBg = 'bg-primary-500/10',
  iconColor = 'text-primary-500',
  trend,
}) {
  return (
    <div className="card card-hover group overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-primary-500/[0.055] blur-2xl transition-opacity duration-500 group-hover:bg-primary-500/[0.12]" />
      <div className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-primary-500/35 to-transparent opacity-60" />
      <div className="flex items-start justify-between gap-3">
        <p className="max-w-[80%] text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-400">
          {label}
        </p>
        {Icon && (
          <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl border border-white/[0.07] ${iconBg} shadow-inner shadow-black/20`}>
            <Icon className={`h-[18px] w-[18px] ${iconColor}`} />
          </span>
        )}
      </div>

      <p className="kpi-value mt-5">{value ?? '—'}</p>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        {sub ? <p className="truncate text-[11px] text-mist-500">{sub}</p> : <span />}
        {trend !== undefined && trend !== null && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
              trend >= 0 ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {trend >= 0 ? (
              <ArrowTrendingUpIcon className="h-3.5 w-3.5" />
            ) : (
              <ArrowTrendingDownIcon className="h-3.5 w-3.5" />
            )}
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      <div className="mt-4 h-px w-full bg-gradient-to-r from-primary-500/40 via-white/[0.06] to-transparent" />
    </div>
  )
}
