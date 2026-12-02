import { useState, useEffect } from 'react'
import { studentService } from '../../services/api'
import toast from 'react-hot-toast'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import {
  BellIcon, CheckIcon, BuildingOfficeIcon, WrenchScrewdriverIcon,
  MegaphoneIcon, DocumentTextIcon, InformationCircleIcon,
} from '@heroicons/react/24/outline'
import { format, isToday, isYesterday } from 'date-fns'

const TYPE_META = {
  allocation: { icon: BuildingOfficeIcon, tone: 'text-primary-500 bg-primary-500/10' },
  complaint: { icon: WrenchScrewdriverIcon, tone: 'text-amber-300 bg-amber-500/10' },
  announcement: { icon: MegaphoneIcon, tone: 'text-violet-300 bg-violet-500/10' },
  application: { icon: DocumentTextIcon, tone: 'text-blue-300 bg-blue-500/10' },
  info: { icon: InformationCircleIcon, tone: 'text-mist-300 bg-white/[0.05]' },
}

function groupByDate(notifications) {
  const groups = {}
  notifications.forEach((n) => {
    const d = new Date(n.created_at)
    const key = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'dd MMM yyyy')
    if (!groups[key]) groups[key] = []
    groups[key].push(n)
  })
  return groups
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)

  const load = async () => {
    try {
      const res = await studentService.getNotifications({ limit: 50 })
      setNotifications(res.data?.data?.notifications || [])
      setUnreadCount(res.data?.data?.unread_count || 0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const markRead = async (id) => {
    try {
      await studentService.markNotificationRead(id)
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)))
      setUnreadCount((c) => Math.max(0, c - 1))
    } catch {
      /* handled globally */
    }
  }

  const markAllRead = async () => {
    setMarking(true)
    try {
      await studentService.markAllNotificationsRead()
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      setUnreadCount(0)
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Failed to mark all as read')
    } finally {
      setMarking(false)
    }
  }

  if (loading) return <LoadingSpinner text="Loading notifications..." />

  const groups = groupByDate(notifications)

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-5 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        eyebrow="Signal feed"
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'You are fully caught up'}
        actions={
          unreadCount > 0 && (
            <button onClick={markAllRead} disabled={marking} className="btn-secondary">
              <CheckIcon className="h-4 w-4" />
              {marking ? 'Marking...' : 'Mark all read'}
            </button>
          )
        }
      />

      {notifications.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon={BellIcon}
            title="No notifications"
            description="Application updates, allocations and complaint activity will appear here."
          />
        </div>
      ) : (
        <div className="space-y-7">
          {Object.entries(groups).map(([date, items]) => (
            <section key={date}>
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">{date}</p>
              <div className="space-y-2.5">
                {items.map((n) => {
                  const meta = TYPE_META[n.type] || TYPE_META.info
                  const Icon = meta.icon
                  return (
                    <button
                      key={n.id}
                      onClick={() => !n.is_read && markRead(n.id)}
                      className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                        !n.is_read
                          ? 'border-primary-500/20 bg-primary-500/[0.05] hover:border-primary-500/35'
                          : 'border-white/[0.06] bg-ink-850 hover:border-white/[0.12]'
                      }`}
                    >
                      <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl border border-white/[0.06] ${meta.tone}`}>
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-3">
                          <span className={`text-[13px] font-medium ${!n.is_read ? 'text-mist-50' : 'text-mist-200'}`}>
                            {n.title}
                          </span>
                          {!n.is_read && <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary-500" />}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-mist-400">{n.message}</span>
                        <span className="mt-1.5 block font-mono text-[10px] text-mist-600">{format(new Date(n.created_at), 'HH:mm')}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
