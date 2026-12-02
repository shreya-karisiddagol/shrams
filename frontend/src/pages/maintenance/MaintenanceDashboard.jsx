import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { staffService } from '../../services/api'
import Badge from '../../components/common/Badge'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import { SkeletonStats, SkeletonPanel } from '../../components/common/Skeleton'
import {
  WrenchScrewdriverIcon, ClockIcon, CheckCircleIcon,
  PauseCircleIcon, ExclamationTriangleIcon, ArrowRightIcon,
  BoltIcon, MapPinIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

export default function MaintenanceDashboard() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      staffService.getProfile(),
      staffService.getWorkloadStats(),
      staffService.getTasks({ limit: 5 }),
    ]).then(([p, s, t]) => {
      if (p.status === 'fulfilled') setProfile(p.value.data?.data)
      if (s.status === 'fulfilled') setStats(s.value.data?.data)
      if (t.status === 'fulfilled') {
        const raw = t.value.data?.data
        setTasks(Array.isArray(raw) ? raw : (raw?.tasks || raw?.data || []))
      }
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-[1400px] space-y-6 p-5 sm:p-6 lg:p-8">
        <SkeletonStats count={4} />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2"><SkeletonPanel rows={5} /></div>
          <SkeletonPanel rows={4} />
        </div>
      </div>
    )
  }

  const workload = [
    { label: 'Pending', value: stats?.total_pending ?? 0, bar: 'bg-blue-400' },
    { label: 'In progress', value: stats?.in_progress ?? 0, bar: 'bg-amber-400' },
    { label: 'On hold', value: stats?.on_hold ?? 0, bar: 'bg-violet-400' },
    { label: 'Resolved', value: stats?.total_resolved ?? 0, bar: 'bg-emerald-400' },
  ]
  const workloadTotal = workload.reduce((sum, item) => sum + item.value, 0) || 1

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-5 sm:p-6 lg:p-8">
      <PageHeader
        eyebrow="Field operations"
        title={`Welcome, ${profile?.full_name?.split(' ')[0] || 'team'}`}
        subtitle={`${profile?.category || 'General maintenance'}${profile?.assigned_block ? ` · Block ${profile.assigned_block}` : profile?.hostel_name ? ` · ${profile.hostel_name}` : ' · All hostels'}`}
        actions={
          <Link to="/maintenance/tasks" className="btn-primary">
            <WrenchScrewdriverIcon className="h-4 w-4" /> Open task queue
          </Link>
        }
      />

      {/* Identity + alert */}
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className="celestial-panel p-6 surface-grid">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-amber-400/[0.14] blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-64 rounded-full bg-warden-500/[0.07] blur-[80px]" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="grid h-16 w-16 flex-shrink-0 place-items-center rounded-2xl border border-amber-500/20 bg-amber-500/10 font-display text-2xl font-semibold text-amber-200">
              {profile?.full_name?.[0]?.toUpperCase() || 'M'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="eyebrow text-amber-300/80">Assigned operator</p>
              <h2 className="mt-1 truncate font-display text-xl font-semibold text-mist-50">{profile?.full_name || 'Maintenance staff'}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="chip capitalize"><BoltIcon className="h-3.5 w-3.5" /> {profile?.category || 'General'}</span>
                <span className="chip"><MapPinIcon className="h-3.5 w-3.5" /> {profile?.assigned_block ? `Block ${profile.assigned_block}` : profile?.hostel_name || 'All hostels'}</span>
                {profile?.employee_id && <span className="chip font-mono">{profile.employee_id}</span>}
              </div>
            </div>
          </div>
        </section>

        {stats?.critical_pending > 0 ? (
          <section className="relative overflow-hidden rounded-2xl border border-red-500/25 bg-red-500/[0.07] p-5">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-red-500/[0.12] blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-red-300">
                <ExclamationTriangleIcon className="h-4 w-4" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">Critical queue</p>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-mist-50">
                {stats.critical_pending}
                <span className="ml-2 text-sm font-normal text-red-200/70">awaiting attention</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-red-100/60">
                Inspect and resolve these complaints before moving to standard tasks.
              </p>
              <Link to="/maintenance/tasks?priority=critical" className="btn-danger mt-4 w-full">
                Review critical tasks
              </Link>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-5">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-500/[0.10] blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircleIcon className="h-4 w-4" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">Queue stable</p>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-mist-50">No critical</p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/50">
                There are no critical complaints waiting. Continue with your standard workload.
              </p>
              <Link to="/maintenance/tasks" className="btn-success mt-4 w-full">Open task queue</Link>
            </div>
          </section>
        )}
      </div>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: ClockIcon, label: 'Pending tasks', value: stats?.total_pending ?? 0, tone: 'text-blue-300 bg-blue-500/10' },
          { icon: WrenchScrewdriverIcon, label: 'In progress', value: stats?.in_progress ?? 0, tone: 'text-amber-300 bg-amber-500/10' },
          { icon: PauseCircleIcon, label: 'On hold', value: stats?.on_hold ?? 0, tone: 'text-violet-300 bg-violet-500/10' },
          { icon: CheckCircleIcon, label: 'Resolved', value: stats?.total_resolved ?? 0, tone: 'text-emerald-300 bg-emerald-500/10' },
        ].map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="card card-hover p-5">
            <div className="flex items-start justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-mist-500">{label}</p>
              <span className={`grid h-9 w-9 place-items-center rounded-xl border border-white/[0.06] ${tone}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
            </div>
            <p className="kpi-value mt-4">{value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="panel lg:col-span-2">
          <div className="panel-header">
            <div>
              <h2 className="font-display text-sm font-semibold text-mist-50">Recently assigned</h2>
              <p className="mt-0.5 text-[11px] text-mist-500">Complaints routed to you by the warden</p>
            </div>
            <Link to="/maintenance/tasks" className="text-xs font-medium text-primary-500 hover:text-primary-400">All tasks →</Link>
          </div>

          {tasks.length === 0 ? (
            <EmptyState
              icon={CheckCircleIcon}
              title="No assigned tasks"
              description="You have no pending maintenance complaints assigned to you right now."
            />
          ) : (
            <div className="p-2">
              {tasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => navigate(`/maintenance/tasks/${t.id}`)}
                  className="group flex w-full items-start justify-between gap-4 rounded-xl px-3 py-3.5 text-left transition-colors hover:bg-white/[0.025]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className="chip">{t.category}</span>
                      <Badge status={t.priority} />
                      <span className="font-mono text-[10px] text-mist-600">Room {t.room_number} · {t.block_name}</span>
                    </div>
                    <h3 className="truncate text-[13px] font-medium text-mist-100">{t.title}</h3>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-mist-500">{t.description}</p>
                  </div>
                  <div className="flex flex-shrink-0 flex-col items-end gap-1.5">
                    <Badge status={t.status} />
                    <span className="text-[10px] text-mist-600">
                      {t.created_at ? format(new Date(t.created_at), 'dd MMM') : ''}
                    </span>
                    <ArrowRightIcon className="h-3.5 w-3.5 text-mist-600 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="font-display text-sm font-semibold text-mist-50">Workload mix</h2>
              <p className="mt-0.5 text-[11px] text-mist-500">Current task distribution</p>
            </div>
            <span className="numeric text-sm text-mist-300">{workloadTotal}</span>
          </div>
          <div className="space-y-4 p-5">
            {workload.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-mist-400">{item.label}</span>
                  <span className="font-mono text-mist-300">{item.value}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                  <div
                    className={`h-full rounded-full ${item.bar} transition-all duration-700`}
                    style={{ width: `${Math.max((item.value / workloadTotal) * 100, item.value > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
              <p className="text-[11px] font-medium text-mist-300">Resolution record</p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist-500">
                {stats?.total_resolved ?? 0} tasks resolved in your account history. Evidence uploads are required before closure.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
