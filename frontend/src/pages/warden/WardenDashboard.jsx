import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { wardenService } from '../../services/api'
import Badge from '../../components/common/Badge'
import PageHeader from '../../components/common/PageHeader'
import { SkeletonStats, SkeletonPanel } from '../../components/common/Skeleton'
import CelestialBanner from '../../components/common/CelestialBanner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import {
  UsersIcon, DocumentTextIcon, BuildingOfficeIcon,
  WrenchScrewdriverIcon, ArrowRightIcon, ExclamationTriangleIcon,
  ArrowsRightLeftIcon, ArrowPathIcon, SparklesIcon,
} from '@heroicons/react/24/outline'

const COLORS = ['#f6ce86', '#69ddf6', '#ffb179', '#8b76ff']

const tooltipStyle = {
  background: '#0e1324',
  border: '1px solid rgba(246,206,134,0.18)',
  borderRadius: 12,
  fontSize: 12,
  color: '#fffaf0',
  boxShadow: '0 24px 60px -24px rgba(0,0,0,0.95), 0 0 30px -18px rgba(246,206,134,0.35)',
}

export default function WardenDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDashboard = () => {
    setLoading(true)
    setError(null)
    wardenService.getDashboard()
      .then((res) => setData(res.data?.data || null))
      .catch((err) => {
        console.error('Warden dashboard fetch error:', err)
        setError(err.response?.data?.message || 'Failed to load dashboard data.')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchDashboard() }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-[1500px] space-y-6 p-5 sm:p-6 lg:p-8">
        <SkeletonStats count={5} />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2"><SkeletonPanel rows={6} /></div>
          <SkeletonPanel rows={5} />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg space-y-4 p-10 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300">
          <ExclamationTriangleIcon className="h-8 w-8" />
        </div>
        <h2 className="font-display text-xl font-semibold text-mist-50">Dashboard unavailable</h2>
        <p className="text-sm text-mist-400">{error || 'Unable to fetch warden dashboard data.'}</p>
        <button onClick={fetchDashboard} className="btn-primary">
          <ArrowPathIcon className="h-4 w-4" /> Try again
        </button>
      </div>
    )
  }

  const occupancyData = data.occupancy_by_block?.map((b) => ({
    name: `Block ${b.block_name}`,
    Occupied: parseInt(b.occupied_beds || 0, 10),
    Available: parseInt(b.available_beds || 0, 10),
  })) || []

  const roomStatusData = [
    { name: 'Available', value: data.room_stats?.available || 0 },
    { name: 'Partial', value: data.room_stats?.partial || 0 },
    { name: 'Full', value: data.room_stats?.full || 0 },
    { name: 'Maintenance', value: data.room_stats?.maintenance || 0 },
  ].filter((d) => d.value > 0)

  const totalRooms = roomStatusData.reduce((sum, d) => sum + d.value, 0)

  const stats = [
    { icon: UsersIcon, label: 'Total students', value: data.stats?.total_students ?? 0, tone: 'text-blue-300 bg-blue-500/10', sub: 'Residents on record' },
    { icon: DocumentTextIcon, label: 'Pending applications', value: data.stats?.pending_applications ?? 0, tone: 'text-amber-300 bg-amber-500/10', sub: 'Awaiting decision' },
    { icon: ArrowsRightLeftIcon, label: 'Student requests', value: data.stats?.pending_requests ?? 0, tone: 'text-violet-300 bg-violet-500/10', sub: 'Change · vacate · transfer' },
    { icon: BuildingOfficeIcon, label: 'Available beds', value: data.stats?.available_beds ?? 0, tone: 'text-primary-500 bg-primary-500/10', sub: 'Ready to allocate' },
    { icon: WrenchScrewdriverIcon, label: 'Open complaints', value: data.stats?.open_complaints ?? 0, tone: 'text-red-300 bg-red-500/10', sub: 'Across the hostel' },
  ]

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-5 sm:p-6 lg:p-8">
      <PageHeader
        eyebrow="Hostel command centre"
        title="Warden dashboard"
        subtitle={data.hostel?.name ? `${data.hostel.name} · Live operational picture` : 'Manage hostel operations, applications and requests'}
        actions={
          <>
            {data.hostel?.name && <span className="chip">{data.hostel.name}</span>}
            <button onClick={fetchDashboard} className="btn-secondary">
              <ArrowPathIcon className="h-4 w-4" /> Refresh
            </button>
          </>
        }
      />

      <CelestialBanner
        eyebrow="Live residency pulse"
        title="Every room, held in the light."
        description={`${data.hostel?.name || 'Your hostel'} is running at ${data.stats?.total_students ?? 0} residents with ${data.stats?.available_beds ?? 0} beds ready for allocation. Applications, requests and service queues converge here.`}
        metrics={[
          { label: 'Residents', value: data.stats?.total_students ?? 0, sub: 'On record' },
          { label: 'Pending applications', value: data.stats?.pending_applications ?? 0, sub: 'Awaiting decision', tone: 'text-amber-200' },
          { label: 'Available beds', value: data.stats?.available_beds ?? 0, sub: 'Ready inventory', tone: 'text-warden-600' },
          { label: 'Open complaints', value: data.stats?.open_complaints ?? 0, sub: 'Service queue', tone: 'text-red-200' },
        ]}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ icon: Icon, label, value, tone, sub }) => (
          <div key={label} className="card card-hover p-5">
            <div className="flex items-start justify-between">
              <p className="max-w-[82%] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.15em] text-mist-500">{label}</p>
              <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl border border-white/[0.06] ${tone}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
            </div>
            <p className="kpi-value mt-4">{value}</p>
            <p className="mt-1.5 truncate text-[11px] text-mist-600">{sub}</p>
          </div>
        ))}
      </section>

      {/* Command links */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { to: '/warden/applications', icon: DocumentTextIcon, title: 'Hostel applications', copy: `${data.stats?.pending_applications || 0} pending review`, tone: 'text-amber-300' },
          { to: '/warden/requests', icon: ArrowsRightLeftIcon, title: 'Student requests', copy: `${data.stats?.pending_requests || 0} need action`, tone: 'text-violet-300' },
          { to: '/warden/allocations', icon: BuildingOfficeIcon, title: 'Room allocation', copy: `${data.stats?.available_beds || 0} beds available`, tone: 'text-primary-500' },
        ].map(({ to, icon: Icon, title, copy, tone }) => (
          <Link key={to} to={to} className="group card card-hover flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <span className={`grid h-10 w-10 place-items-center rounded-xl border border-white/[0.06] bg-white/[0.03] ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[13px] font-medium text-mist-100">{title}</p>
                <p className="mt-0.5 text-[11px] text-mist-500">{copy}</p>
              </div>
            </div>
            <ArrowRightIcon className="h-4 w-4 text-mist-600 transition-all group-hover:translate-x-1 group-hover:text-primary-500" />
          </Link>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="panel lg:col-span-2">
          <div className="panel-header">
            <div>
              <h2 className="font-display text-sm font-semibold text-mist-50">Block occupancy</h2>
              <p className="mt-0.5 text-[11px] text-mist-500">Occupied versus available beds by block</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-medium text-mist-400">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary-500" /> Occupied</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-warden-500" /> Available</span>
            </div>
          </div>
          <div className="p-4">
            {occupancyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={occupancyData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7f8d92' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#7f8d92' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="Occupied" fill="#f6ce86" radius={[5, 5, 0, 0]} maxBarSize={34} />
                  <Bar dataKey="Available" fill="#25647a" radius={[5, 5, 0, 0]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-mist-500">No occupancy data recorded yet.</p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="font-display text-sm font-semibold text-mist-50">Room composition</h2>
              <p className="mt-0.5 text-[11px] text-mist-500">Live status distribution</p>
            </div>
            <span className="numeric text-sm text-mist-300">{totalRooms}<span className="ml-1 text-[10px] font-normal text-mist-600">rooms</span></span>
          </div>
          <div className="p-4">
            {roomStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={roomStatusData} cx="50%" cy="46%" innerRadius={58} outerRadius={88} paddingAngle={3} dataKey="value" stroke="none">
                    {roomStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11, color: '#a4b0b4' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-16 text-center text-sm text-mist-500">No room data recorded yet.</p>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="font-display text-sm font-semibold text-mist-50">Recent applications</h2>
              <p className="mt-0.5 text-[11px] text-mist-500">Latest residents entering the pipeline</p>
            </div>
            <Link to="/warden/applications" className="text-xs font-medium text-primary-500 hover:text-primary-400">View all →</Link>
          </div>
          <div className="p-2">
            {(data.recent_applications || []).slice(0, 5).map((app) => (
              <div key={app.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.025]">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-white/[0.04] text-xs font-semibold text-mist-300">
                    {app.student_name?.[0] || '?'}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-mist-100">{app.student_name}</p>
                    <p className="truncate text-[11px] text-mist-500">{app.usn} · {app.preferred_room_type || 'Any room'}</p>
                  </div>
                </div>
                <Badge status={app.status} />
              </div>
            ))}
            {!data.recent_applications?.length && (
              <p className="py-12 text-center text-sm text-mist-500">No recent applications.</p>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <ExclamationTriangleIcon className="h-4 w-4 text-red-300" />
              <h2 className="font-display text-sm font-semibold text-mist-50">Urgent complaints</h2>
            </div>
            <Link to="/warden/complaints" className="text-xs font-medium text-primary-500 hover:text-primary-400">View all →</Link>
          </div>
          <div className="p-2">
            {(data.urgent_complaints || []).slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-red-500/[0.04]">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-mist-100">{c.title}</p>
                  <p className="truncate text-[11px] text-mist-500">{c.category} · Room {c.room_number}</p>
                </div>
                <Badge status={c.priority} />
              </div>
            ))}
            {!data.urgent_complaints?.length && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <SparklesIcon className="h-7 w-7 text-emerald-400/60" />
                <p className="mt-3 text-sm font-medium text-mist-300">No urgent complaints</p>
                <p className="mt-1 text-xs text-mist-500">The hostel is operating cleanly.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
