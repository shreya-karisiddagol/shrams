const TONES = {
  lime: 'bg-primary-500/10 text-primary-600 border-primary-500/25',
  gold: 'bg-primary-500/10 text-primary-600 border-primary-500/25',
  green: 'bg-emerald-500/10 text-emerald-200 border-emerald-500/25',
  red: 'bg-red-500/10 text-red-200 border-red-500/25',
  amber: 'bg-amber-500/10 text-amber-200 border-amber-500/25',
  blue: 'bg-warden-500/10 text-warden-600 border-warden-500/25',
  violet: 'bg-violet-500/10 text-violet-200 border-violet-500/25',
  slate: 'bg-white/[0.05] text-mist-300 border-white/10',
}

const statusConfig = {
  pending: { label: 'Pending', tone: 'amber' },
  approved: { label: 'Approved', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'red' },
  waitlisted: { label: 'Waitlisted', tone: 'violet' },
  active: { label: 'Active', tone: 'blue' },
  inactive: { label: 'Inactive', tone: 'slate' },
  vacated: { label: 'Vacated', tone: 'slate' },
  transferred: { label: 'Transferred', tone: 'violet' },
  acknowledged: { label: 'Acknowledged', tone: 'blue' },
  in_progress: { label: 'In Progress', tone: 'violet' },
  on_hold: { label: 'On Hold', tone: 'amber' },
  resolved: { label: 'Resolved', tone: 'green' },
  closed: { label: 'Closed', tone: 'slate' },
  reopened: { label: 'Reopened', tone: 'red' },
  low: { label: 'Low', tone: 'slate' },
  medium: { label: 'Medium', tone: 'blue' },
  high: { label: 'High', tone: 'amber' },
  critical: { label: 'Critical', tone: 'red' },
  available: { label: 'Available', tone: 'green' },
  fully_occupied: { label: 'Full', tone: 'red' },
  partially_occupied: { label: 'Partial', tone: 'amber' },
  maintenance: { label: 'Maintenance', tone: 'amber' },
  reserved: { label: 'Reserved', tone: 'blue' },
  occupied: { label: 'Occupied', tone: 'violet' },
}

export default function Badge({ status, label, size = 'sm' }) {
  const cfg = statusConfig[status] || { label: label || status, tone: 'slate' }
  const sizeClass = size === 'sm' ? 'text-[11px] px-2.5 py-0.5' : 'text-xs px-3 py-1'
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium capitalize shadow-[inset_0_0_12px_rgba(255,250,240,0.03)] ${sizeClass} ${TONES[cfg.tone]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-90 shadow-[0_0_8px_currentColor]" />
      {label || cfg.label}
    </span>
  )
}
