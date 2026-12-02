import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { studentService } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import Badge from '../../components/common/Badge'
import PageHeader from '../../components/common/PageHeader'
import { SkeletonStats, SkeletonPanel } from '../../components/common/Skeleton'
import {
  DocumentTextIcon, BuildingOfficeIcon, WrenchScrewdriverIcon,
  BellIcon, PlusIcon, ArrowRightIcon, CheckCircleIcon,
  MapPinIcon, CalendarDaysIcon, SparklesIcon, QueueListIcon,
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const STAGES = ['Submitted', 'Under review', 'Decision']

export default function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [apps, alloc, comps, notifs] = await Promise.allSettled([
          studentService.getApplications(),
          studentService.getAllocation(),
          studentService.getComplaints({ limit: 3 }),
          studentService.getNotifications({ limit: 5 }),
        ])
        const appsRaw = apps.status === 'fulfilled' ? apps.value.data?.data : null
        const appList = Array.isArray(appsRaw)
          ? appsRaw
          : (Array.isArray(appsRaw?.data) ? appsRaw.data : (Array.isArray(appsRaw?.applications) ? appsRaw.applications : []))

        setData({
          application: appList[0] || null,
          allocation: alloc.status === 'fulfilled' ? alloc.value.data?.data : null,
          complaints: comps.status === 'fulfilled' ? comps.value.data?.data?.complaints || [] : [],
          notifications: notifs.status === 'fulfilled' ? notifs.value.data?.data?.notifications || [] : [],
          unreadCount: notifs.status === 'fulfilled' ? notifs.value.data?.data?.unread_count || 0 : 0,
        })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const { application, allocation, complaints = [], notifications = [], unreadCount = 0 } = data || {}
  const openComplaints = complaints.filter((c) => !['resolved', 'closed'].includes(c.status)).length
  const stageIndex =
    application?.status === 'pending' ? 1 : application ? 2 : -1

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-5 sm:p-6 lg:p-8">
      <PageHeader
        eyebrow="Resident workspace"
        title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${user?.full_name?.split(' ')[0] || 'student'}`}
        subtitle={format(new Date(), 'EEEE, dd MMMM yyyy')}
        actions={
          <>
            <Link to="/student/complaints/new" className="btn-secondary">
              <WrenchScrewdriverIcon className="h-4 w-4" /> New complaint
            </Link>
            <Link to="/student/application/new" className="btn-primary">
              <PlusIcon className="h-4 w-4" /> Apply for hostel
            </Link>
          </>
        }
      />

      {loading ? (
        <>
          <SkeletonStats count={4} />
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2"><SkeletonPanel rows={5} /></div>
            <SkeletonPanel rows={4} />
          </div>
        </>
      ) : (
        <>
          {/* Residency hero */}
          <section className="celestial-panel animate-fade-up">
            <div className="pointer-events-none absolute inset-0 surface-grid opacity-35" />
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-primary-500/[0.16] blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-72 rounded-full bg-warden-500/[0.08] blur-[100px]" />
            <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip">
                    <SparklesIcon className="h-3.5 w-3.5 text-primary-500" />
                    Residency status
                  </span>
                  <Badge status={allocation?.status || (application ? 'pending' : 'inactive')} label={allocation ? 'Active resident' : application ? 'Application in progress' : 'Not applied'} size="md" />
                </div>

                {allocation ? (
                  <>
                    <div className="mt-5 flex items-end gap-4">
                      <p className="celestial-serif text-[76px] font-medium leading-none tracking-tight text-mist-50">
                        {allocation.room_number}
                      </p>
                      <div className="pb-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist-500">Room number</p>
                        <p className="text-sm font-medium text-mist-200">{allocation.hostel_name}</p>
                      </div>
                    </div>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-mist-400">
                      You are assigned to bed <span className="font-medium text-mist-200">{allocation.bed_number}</span> in
                      block <span className="font-medium text-mist-200">{allocation.block_name}</span>. Keep your residency
                      details up to date.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2.5">
                      <span className="chip"><BuildingOfficeIcon className="h-3.5 w-3.5" /> Block {allocation.block_name || '—'}</span>
                      <span className="chip capitalize"><QueueListIcon className="h-3.5 w-3.5" /> {allocation.room_type || 'Standard'} room</span>
                      <span className="chip"><CalendarDaysIcon className="h-3.5 w-3.5" /> {allocation.check_in_date ? `Checked in ${format(new Date(allocation.check_in_date), 'dd MMM yyyy')}` : 'Check-in pending'}</span>
                    </div>
                    <Link to="/student/allocation" className="btn-secondary mt-6">
                      View allocation <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  </>
                ) : (
                  <>
                    <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-mist-50">
                      No room assigned yet.
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-mist-400">
                      {application
                        ? 'Your application is in the review pipeline. You will be notified the moment a decision is made.'
                        : 'Submit a hostel application to enter the allocation engine and secure your campus residence.'}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link to={application ? '/student/application/status' : '/student/application/new'} className="btn-primary">
                        {application ? 'Track application' : 'Start application'}
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                      <Link to="/student/services" className="btn-secondary">Explore services</Link>
                    </div>
                  </>
                )}
              </div>

              {/* Application fingerprint */}
              <div className="rounded-2xl border border-white/[0.07] bg-ink-900/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Application</p>
                  {application ? <Badge status={application.status} /> : <span className="text-[11px] text-mist-600">None</span>}
                </div>
                <p className="mt-3 font-display text-2xl font-semibold text-mist-50">
                  {application ? (application.preferred_hostel_name || application.hostel_name || 'Hostel') : 'Not started'}
                </p>
                <p className="mt-1 text-xs text-mist-500">
                  {application ? `Submitted ${format(new Date(application.created_at), 'dd MMM yyyy')}` : 'Your application record appears here.'}
                </p>

                <div className="mt-6 space-y-3">
                  {STAGES.map((stage, i) => {
                    const done = application ? i <= stageIndex : false
                    const active = application && i === stageIndex
                    return (
                      <div key={stage} className="flex items-center gap-3">
                        <span
                          className={`grid h-6 w-6 flex-shrink-0 place-items-center rounded-full text-[10px] font-semibold ${
                            done
                              ? 'bg-primary-500 text-ink-950'
                              : 'border border-white/10 text-mist-600'
                          }`}
                        >
                          {done ? '✓' : i + 1}
                        </span>
                        <span className={`flex-1 text-xs ${done ? 'font-medium text-mist-200' : 'text-mist-600'}`}>{stage}</span>
                        {active && <span className="text-[10px] font-medium uppercase tracking-wider text-primary-500">Current</span>}
                      </div>
                    )
                  })}
                </div>
                <Link to="/student/application/status" className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-primary-500 hover:text-primary-400">
                  Full application record <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>

          {/* KPI strip */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: DocumentTextIcon, label: 'Application', value: application?.status ? application.status.replace('_', ' ') : 'None', sub: application ? 'Latest submission' : 'No application yet', tone: 'text-blue-300 bg-blue-500/10' },
              { icon: BuildingOfficeIcon, label: 'Allocation', value: allocation ? 'Active' : 'Pending', sub: allocation ? `Room ${allocation.room_number}` : 'Not assigned', tone: 'text-primary-500 bg-primary-500/10' },
              { icon: WrenchScrewdriverIcon, label: 'Open complaints', value: openComplaints, sub: 'Awaiting resolution', tone: 'text-amber-300 bg-amber-500/10' },
              { icon: BellIcon, label: 'Unread updates', value: unreadCount, sub: 'Notifications', tone: 'text-violet-300 bg-violet-500/10' },
            ].map(({ icon: Icon, label, value, sub, tone }) => (
              <div key={label} className="card card-hover flex items-center gap-4 p-5">
                <span className={`grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl border border-white/[0.06] ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-mist-500">{label}</p>
                  <p className="numeric mt-1 truncate text-xl capitalize text-mist-50">{value}</p>
                  <p className="truncate text-[11px] text-mist-600">{sub}</p>
                </div>
              </div>
            ))}
          </section>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Complaints */}
            <section className="panel lg:col-span-2">
              <div className="panel-header">
                <div>
                  <h2 className="font-display text-sm font-semibold text-mist-50">Service requests</h2>
                  <p className="mt-0.5 text-[11px] text-mist-500">Your most recent maintenance activity</p>
                </div>
                <Link to="/student/complaints" className="text-xs font-medium text-primary-500 hover:text-primary-400">View all →</Link>
              </div>
              <div className="p-2">
                {complaints.length > 0 ? (
                  complaints.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-white/[0.025]">
                      <span className={`h-2 w-2 flex-shrink-0 rounded-full ${
                        c.status === 'pending' ? 'bg-amber-400' :
                        c.status === 'resolved' || c.status === 'closed' ? 'bg-emerald-400' :
                        c.status === 'in_progress' ? 'bg-violet-400' : 'bg-mist-500'
                      }`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-mist-100">{c.title}</p>
                        <p className="mt-0.5 text-[11px] text-mist-500">{c.category} · {format(new Date(c.created_at), 'dd MMM yyyy')}</p>
                      </div>
                      <Badge status={c.status} />
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <CheckCircleIcon className="h-8 w-8 text-emerald-400/60" />
                    <p className="mt-3 text-sm font-medium text-mist-200">No open issues</p>
                    <p className="mt-1 text-xs text-mist-500">Raise a complaint if something needs attention in your block.</p>
                    <Link to="/student/complaints/new" className="btn-secondary mt-4">New complaint</Link>
                  </div>
                )}
              </div>
            </section>

            {/* Notifications timeline */}
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="font-display text-sm font-semibold text-mist-50">Signal feed</h2>
                  <p className="mt-0.5 text-[11px] text-mist-500">Latest campus updates</p>
                </div>
                <Link to="/student/notifications" className="text-xs font-medium text-primary-500 hover:text-primary-400">All →</Link>
              </div>
              <div className="p-4">
                {notifications.length > 0 ? (
                  <div className="relative space-y-4 before:absolute before:bottom-2 before:left-[3px] before:top-2 before:w-px before:bg-white/[0.07]">
                    {notifications.map((n) => (
                      <div key={n.id} className="relative pl-4">
                        <span className={`absolute left-0 top-1.5 h-[7px] w-[7px] rounded-full ${!n.is_read ? 'bg-primary-500 shadow-[0_0_0_3px_rgba(201,255,92,0.14)]' : 'bg-mist-600'}`} />
                        <p className={`text-xs font-medium ${!n.is_read ? 'text-mist-100' : 'text-mist-300'}`}>{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-mist-500">{n.message}</p>
                        <p className="mt-1 font-mono text-[10px] text-mist-600">{format(new Date(n.created_at), 'dd MMM · HH:mm')}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <BellIcon className="h-8 w-8 text-mist-600" />
                    <p className="mt-3 text-sm font-medium text-mist-300">All caught up</p>
                    <p className="mt-1 text-xs text-mist-500">New updates will appear here.</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Quick links */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { to: '/student/allocation', icon: MapPinIcon, title: 'My residency', copy: 'Room, block and bed details' },
              { to: '/student/announcements', icon: SparklesIcon, title: 'Announcements', copy: 'Notices from your warden' },
              { to: '/student/services', icon: QueueListIcon, title: 'Services & FAQs', copy: 'Guidance and campus support' },
              { to: '/student/profile', icon: DocumentTextIcon, title: 'Profile', copy: 'Keep your details current' },
            ].map(({ to, icon: Icon, title, copy }) => (
              <Link key={to} to={to} className="group card card-hover flex items-start gap-3 p-4">
                <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-mist-400 transition-colors group-hover:text-primary-500">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-mist-100">{title}</span>
                  <span className="mt-0.5 block text-[11px] text-mist-500">{copy}</span>
                </span>
              </Link>
            ))}
          </section>
        </>
      )}
    </div>
  )
}
