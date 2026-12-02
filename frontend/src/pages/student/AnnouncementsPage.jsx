import { useState, useEffect } from 'react'
import { studentService } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import { MegaphoneIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const PRIORITY_STYLES = {
  normal: { badge: 'bg-blue-500/10 text-blue-300 border border-blue-500/20', border: 'border-blue-500/30', dot: 'bg-blue-400' },
  important: { badge: 'bg-amber-500/10 text-amber-300 border border-amber-500/20', border: 'border-amber-500/30', dot: 'bg-amber-400' },
  urgent: { badge: 'bg-red-500/10 text-red-300 border border-red-500/20', border: 'border-red-500/30', dot: 'bg-red-400' },
}

const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  try {
    return format(new Date(dateStr), 'dd MMM yyyy · hh:mm a')
  } catch (_) {
    return '—'
  }
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    studentService.getAnnouncements()
      .then((res) => {
        const raw = res.data?.data
        const list = Array.isArray(raw)
          ? raw
          : (Array.isArray(raw?.data) ? raw.data : (Array.isArray(raw?.announcements) ? raw.announcements : []))
        setAnnouncements(list)
      })
      .catch((err) => {
        console.error('Error fetching announcements:', err)
        setAnnouncements([])
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all'
    ? (Array.isArray(announcements) ? announcements : [])
    : (Array.isArray(announcements) ? announcements.filter((a) => a.priority === filter) : [])

  if (loading) return <LoadingSpinner text="Loading announcements..." />

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        eyebrow="Campus notices"
        title="Announcements"
        subtitle="Official notices from hostel management."
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'urgent', 'important', 'normal'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium capitalize transition-all ${
              filter === f
                ? 'border-primary-500/50 bg-primary-500/15 text-primary-500'
                : 'border-white/[0.08] bg-ink-850 text-mist-400 hover:border-white/[0.16] hover:text-mist-100'
            }`}
          >
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="panel">
          <EmptyState icon={MegaphoneIcon} title="No announcements" description="Check back later for hostel announcements." />
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((a) => {
            const style = PRIORITY_STYLES[a.priority] || PRIORITY_STYLES.normal
            return (
              <article key={a.id} className={`panel border-l-2 p-5 ${style.border}`}>
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.badge}`}>
                    {a.priority}
                  </span>
                  {a.hostel_name && (
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-mist-400">
                      {a.hostel_name}
                    </span>
                  )}
                  <span className="ml-auto font-mono text-[10px] text-mist-600">{formatDate(a.created_at)}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-mist-50">{a.title}</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-mist-400">{a.content}</p>
                <div className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] text-mist-600">
                  Posted by {a.posted_by_name || 'Hostel Management'}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
