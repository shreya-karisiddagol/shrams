import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import {
  AcademicCapIcon, BuildingOffice2Icon, WrenchScrewdriverIcon, ClipboardDocumentListIcon,
  ExclamationTriangleIcon, HomeModernIcon, UsersIcon, ChartBarIcon,
  HomeIcon, UserGroupIcon, RectangleGroupIcon, ArrowPathIcon,
  ArrowRightOnRectangleIcon, Bars3Icon, XMarkIcon, ChevronRightIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import { adminService } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'
import CelestialBanner from '../../components/common/CelestialBanner'
import Badge from '../../components/common/Badge'
import Logo from '../../components/common/Logo'

const sections = [
  { key: 'dashboard', label: 'Overview', icon: HomeIcon, desc: 'System snapshot' },
  { key: 'students', label: 'Students', icon: UsersIcon, desc: 'Resident accounts' },
  { key: 'staff', label: 'Staff', icon: UserGroupIcon, desc: 'Wardens & maintenance' },
  { key: 'hostels', label: 'Hostels', icon: BuildingOffice2Icon, desc: 'Campus inventory' },
  { key: 'blocks', label: 'Blocks', icon: RectangleGroupIcon, desc: 'Wings & floors' },
  { key: 'rooms', label: 'Rooms', icon: HomeModernIcon, desc: 'Beds & occupancy' },
  { key: 'applications', label: 'Applications', icon: ClipboardDocumentListIcon, desc: 'Admissions pipeline' },
  { key: 'complaints', label: 'Complaints', icon: WrenchScrewdriverIcon, desc: 'Service requests' },
  { key: 'reports', label: 'Reports', icon: ChartBarIcon, desc: 'Occupancy analytics' },
]

const readable = (value) => String(value || '').replaceAll('_', ' ')
const listData = (response) => {
  const data = response?.data?.data
  return Array.isArray(data) ? data : data?.users || data?.rooms || data?.applications || data?.complaints || []
}

const TH = ({ children }) => (
  <th className="whitespace-nowrap px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-mist-500">
    {children}
  </th>
)
const TD = ({ children, className = '' }) => (
  <td className={`whitespace-nowrap px-4 py-3 text-[13px] text-mist-300 ${className}`}>{children}</td>
)

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [section, setSection] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [hostels, setHostels] = useState([])
  const [blocks, setBlocks] = useState([])
  const [selectedHostel, setSelectedHostel] = useState('')
  const [saving, setSaving] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const active = sections.find((item) => item.key === section) || sections[0]

  const load = async () => {
    setLoading(true)
    try {
      if (section === 'dashboard') {
        const [stats, hostelsRes] = await Promise.all([adminService.getDashboard(), adminService.getHostels()])
        setData(stats.data.data)
        setHostels(hostelsRes.data.data)
      } else if (section === 'students') {
        setData(listData(await adminService.getUsers({ role: 'student', limit: 100 })))
      } else if (section === 'staff') {
        setData(listData(await adminService.getStaff({ limit: 100 })))
        const hostelsRes = await adminService.getHostels()
        setHostels(hostelsRes.data.data)
      } else if (section === 'hostels') {
        const response = await adminService.getHostels()
        setData(response.data.data)
        setHostels(response.data.data)
      } else if (section === 'blocks') {
        const response = await adminService.getHostels()
        setHostels(response.data.data)
        if (selectedHostel) {
          setData((await adminService.getBlocks(selectedHostel)).data.data)
        } else setData([])
      } else if (section === 'rooms') {
        const [roomsRes, hostelsRes] = await Promise.all([adminService.getRooms({ limit: 100 }), adminService.getHostels()])
        setData(listData(roomsRes))
        setHostels(hostelsRes.data.data)
      } else if (section === 'applications') {
        setData(listData(await adminService.getApplications({ limit: 100 })))
      } else if (section === 'complaints') {
        setData(listData(await adminService.getComplaints({ limit: 100 })))
      } else {
        setData((await adminService.getOccupancyReport()).data.data)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to load ${section}.`)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [section, selectedHostel])

  const mutate = async (operation, successMessage) => {
    setSaving(true)
    try {
      await operation()
      toast.success(successMessage)
      await load()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed.')
    } finally {
      setSaving(false)
    }
  }

  const createStaff = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    mutate(async () => adminService.createStaff(payload), 'Staff account created.')
    event.currentTarget.reset()
  }

  const createHostel = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    payload.facilities = payload.facilities ? payload.facilities.split(',').map((item) => item.trim()).filter(Boolean) : []
    mutate(async () => adminService.createHostel(payload), 'Hostel created.')
    event.currentTarget.reset()
  }

  const createBlock = (event) => {
    event.preventDefault()
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries())
    mutate(async () => adminService.createBlock(payload), 'Block created.')
    event.currentTarget.reset()
  }

  const createRoom = (event) => {
    event.preventDefault()
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries())
    payload.capacity = Number(payload.capacity)
    payload.floor = Number(payload.floor)
    payload.amenities = payload.amenities ? payload.amenities.split(',').map((item) => item.trim()).filter(Boolean) : []
    mutate(async () => adminService.createRoom(payload), 'Room and beds created.')
    event.currentTarget.reset()
  }

  const loadBlocksForHostel = async (hostelId) => {
    setSelectedHostel(hostelId)
    if (!hostelId) {
      setBlocks([])
      return
    }
    try {
      setBlocks((await adminService.getBlocks(hostelId)).data.data)
    } catch (error) {
      setBlocks([])
      toast.error(error.response?.data?.message || 'Failed to load hostel blocks.')
    }
  }

  const toggleUser = (user) => mutate(
    () => adminService.updateUser(user.id, { is_active: !user.is_active }),
    `Account ${user.is_active ? 'deactivated' : 'activated'}.`
  )

  const toggleHostel = (hostel) => mutate(
    () => adminService.updateHostel(hostel.id, { is_active: !hostel.is_active }),
    `Hostel ${hostel.is_active ? 'deactivated' : 'activated'}.`
  )

  const toggleBlock = (block) => mutate(
    () => adminService.updateBlock(block.id, { is_active: !block.is_active }),
    `Block ${block.is_active ? 'deactivated' : 'activated'}.`
  )

  const updateBed = (bed, status) => mutate(
    () => adminService.updateBed(bed.id, { status }),
    'Bed status updated.'
  )

  const handleLogout = () => { logout(); navigate('/login') }

  const sectionNav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">
        <Logo size={34} withWordmark subtitle="Administration" />
        <button onClick={() => setSidebarOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-mist-400 hover:bg-white/[0.06] lg:hidden">
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">Operations console</p>
        <div className="space-y-0.5">
          {sections.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => { setSection(key); setSidebarOpen(false) }}
              className={`sidebar-link w-full text-left ${section === key ? 'sidebar-link-active' : 'sidebar-link-inactive'}`}
            >
              <Icon className="h-[18px] w-[18px] flex-shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {section === key && <ChevronRightIcon className="h-3.5 w-3.5" />}
            </button>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
          <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-violet-500/15 text-sm font-semibold text-violet-300">
            {user?.full_name?.[0]?.toUpperCase() || 'A'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-mist-100">{user?.full_name || 'Administrator'}</p>
            <p className="truncate text-[11px] text-mist-500">System administration</p>
          </div>
        </div>
        <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-mist-500 transition-colors hover:bg-white/[0.05] hover:text-mist-100">
          <ArrowRightOnRectangleIcon className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-transparent">
      {/* Desktop sidebar */}
      <aside className="hidden w-[260px] flex-shrink-0 border-r border-white/[0.07] bg-ink-900/55 backdrop-blur-md lg:block">
        <div className="sticky top-0 h-screen">{sectionNav}</div>
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative h-full w-[276px] border-r border-primary-500/15 bg-[linear-gradient(160deg,rgba(19,26,46,0.98),rgba(6,8,18,0.99))] shadow-lift animate-slide-in">{sectionNav}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/[0.07] bg-ink-950/35 px-4 backdrop-blur-md sm:px-6">
          <button onClick={() => setSidebarOpen(true)} className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-ink-800 text-mist-300 lg:hidden">
            <Bars3Icon className="h-5 w-5" />
          </button>
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="text-mist-600">Administration</span>
            <ChevronRightIcon className="h-3 w-3 text-mist-600" />
            <span className="truncate font-medium text-mist-200">{active.label}</span>
          </div>
          <div className="flex-1" />
          <span className="hidden items-center gap-1.5 text-[11px] font-medium text-mist-500 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-500" /> Live data
          </span>
          <button onClick={load} disabled={loading} className="btn-secondary !px-3 !py-2 text-xs">
            <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/15 text-xs font-semibold text-violet-300">
            {user?.full_name?.[0]?.toUpperCase() || 'A'}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1400px] space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-violet-300/80">SHRAMS administration</p>
                <h1 className="page-title mt-2">{active.label}</h1>
                <p className="page-subtitle">{active.desc} · Manage hostel operations, staff and student records.</p>
              </div>
              {section !== 'dashboard' && (
                <span className="chip self-start">{Array.isArray(data) ? data.length : 0} records loaded</span>
              )}
            </div>

            {loading ? <LoadingSpinner text={`Loading ${section}`} /> : (
              <>
                {section === 'dashboard' && data && (
                  <div className="space-y-6">
                    <CelestialBanner
                      eyebrow="Operational command centre"
                      title="A campus held in perfect orbit."
                      description="Residence supply, admissions, staffing and service queues rendered as one continuous operational picture."
                      metrics={[
                        { label: 'Students', value: data.students, sub: 'Resident accounts' },
                        { label: 'Active hostels', value: data.active_hostels, sub: 'Live residences', tone: 'text-warden-600' },
                        { label: 'Pending applications', value: data.pending_applications, sub: 'Needs review', tone: 'text-amber-200' },
                        { label: 'Open complaints', value: data.open_complaints, sub: 'Service backlog', tone: 'text-red-200' },
                      ]}
                    />
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <StatCard icon={AcademicCapIcon} label="Students" value={data.students} sub="Resident accounts" iconBg="bg-blue-500/10" iconColor="text-blue-300" />
                      <StatCard icon={UsersIcon} label="Wardens" value={data.wardens} sub="Hostel leadership" iconBg="bg-violet-500/10" iconColor="text-violet-300" />
                      <StatCard icon={WrenchScrewdriverIcon} label="Maintenance staff" value={data.maintenance_staff} sub="Field operators" iconBg="bg-amber-500/10" iconColor="text-amber-300" />
                      <StatCard icon={BuildingOffice2Icon} label="Active hostels" value={data.active_hostels} sub="Live residences" iconBg="bg-primary-500/10" iconColor="text-primary-500" />
                      <StatCard icon={ClipboardDocumentListIcon} label="Pending applications" value={data.pending_applications} sub="Needs review" iconBg="bg-amber-500/10" iconColor="text-amber-300" />
                      <StatCard icon={ExclamationTriangleIcon} label="Open complaints" value={data.open_complaints} sub="Service backlog" iconBg="bg-red-500/10" iconColor="text-red-300" />
                      <StatCard icon={HomeModernIcon} label="Available beds" value={data.available_beds} sub="Ready inventory" iconBg="bg-emerald-500/10" iconColor="text-emerald-300" />
                      <StatCard icon={ChartBarIcon} label="Active allocations" value={data.active_allocations} sub="Live residencies" iconBg="bg-teal-500/10" iconColor="text-teal-300" />
                    </div>

                    <div className="grid gap-5 lg:grid-cols-3">
                      <section className="panel lg:col-span-2">
                        <div className="panel-header">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-mist-50">Operational pressure</h2>
                            <p className="mt-0.5 text-[11px] text-mist-500">Work queues that need administrator attention</p>
                          </div>
                        </div>
                        <div className="divide-y divide-white/[0.05] p-2">
                          {[
                            { label: 'Pending applications', value: data.pending_applications, section: 'applications', icon: ClipboardDocumentListIcon, tone: 'text-amber-300 bg-amber-500/10' },
                            { label: 'Open complaints', value: data.open_complaints, section: 'complaints', icon: WrenchScrewdriverIcon, tone: 'text-red-300 bg-red-500/10' },
                            { label: 'Unallocated beds', value: data.available_beds, section: 'rooms', icon: HomeModernIcon, tone: 'text-primary-500 bg-primary-500/10' },
                          ].map(({ label, value, section: target, icon: Icon, tone }) => (
                            <button key={label} onClick={() => setSection(target)} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3.5 text-left transition-colors hover:bg-white/[0.025]">
                              <div className="flex items-center gap-3">
                                <span className={`grid h-9 w-9 place-items-center rounded-lg ${tone}`}><Icon className="h-[18px] w-[18px]" /></span>
                                <span className="text-[13px] font-medium text-mist-100">{label}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="numeric text-lg text-mist-50">{value ?? 0}</span>
                                <ChevronRightIcon className="h-4 w-4 text-mist-600" />
                              </div>
                            </button>
                          ))}
                        </div>
                      </section>

                      <section className="panel">
                        <div className="panel-header">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-mist-50">Campus network</h2>
                            <p className="mt-0.5 text-[11px] text-mist-500">Residence supply and staffing</p>
                          </div>
                        </div>
                        <div className="space-y-3 p-5">
                          {[
                            ['Active hostels', data.active_hostels, 'bg-primary-500'],
                            ['Wardens online', data.wardens, 'bg-violet-400'],
                            ['Maintenance crew', data.maintenance_staff, 'bg-amber-400'],
                          ].map(([label, value, color]) => (
                            <div key={label} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                              <span className="flex items-center gap-2 text-xs text-mist-400">
                                <span className={`h-1.5 w-1.5 rounded-full ${color}`} /> {label}
                              </span>
                              <span className="numeric text-sm text-mist-100">{value ?? 0}</span>
                            </div>
                          ))}
                          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-500">Allocation health</p>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-mist-500">
                              {data.active_allocations ?? 0} active residencies are tracked against {data.available_beds ?? 0} available beds.
                            </p>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>
                )}

                {section === 'staff' && (
                  <div className="space-y-5">
                    <section className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="font-display text-sm font-semibold text-mist-50">Create staff account</h2>
                          <p className="mt-0.5 text-[11px] text-mist-500">Provision a warden or maintenance operator</p>
                        </div>
                      </div>
                      <form onSubmit={createStaff} className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
                        <input className="input-field" name="full_name" placeholder="Full name" required />
                        <input className="input-field" name="email" type="email" placeholder="Email" required />
                        <input className="input-field" name="phone" placeholder="Phone" />
                        <input className="input-field" name="password" type="password" minLength="8" placeholder="Temporary password (8+)" required />
                        <select className="input-field" name="role" required defaultValue="warden">
                          <option value="warden">Warden</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                        <select className="input-field" name="hostel_id" defaultValue="" onChange={(event) => loadBlocksForHostel(event.target.value)}>
                          <option value="">Choose hostel (required for warden)</option>
                          {hostels.map((hostel) => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
                        </select>
                        <select className="input-field" name="assigned_block_id" defaultValue="">
                          <option value="">Maintenance block (optional)</option>
                          {blocks.map((block) => <option key={block.id} value={block.id}>{block.block_name}</option>)}
                        </select>
                        <input className="input-field" name="category" placeholder="Trade / category" />
                        <button className="btn-primary sm:col-span-2 lg:col-span-4" disabled={saving}>Create staff account</button>
                      </form>
                      <p className="px-5 pb-5 text-[11px] text-mist-500">
                        Maintenance staff may optionally be assigned a block after creation in their profile.
                      </p>
                    </section>

                    <UserTable data={data} onToggle={toggleUser} />
                  </div>
                )}

                {section === 'hostels' && (
                  <div className="space-y-5">
                    <section className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="font-display text-sm font-semibold text-mist-50">Add hostel</h2>
                          <p className="mt-0.5 text-[11px] text-mist-500">Register a new residence in the campus network</p>
                        </div>
                      </div>
                      <form onSubmit={createHostel} className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        <input className="input-field" name="name" placeholder="Hostel name" required />
                        <select className="input-field" name="type"><option value="boys">Boys</option><option value="girls">Girls</option></select>
                        <input className="input-field" name="address" placeholder="Address" />
                        <input className="input-field" name="total_capacity" type="number" min="0" placeholder="Capacity (optional)" />
                        <input className="input-field" name="facilities" placeholder="Facilities, comma separated" />
                        <button className="btn-primary" disabled={saving}>Add hostel</button>
                        <textarea className="input-field lg:col-span-3" name="rules" placeholder="Hostel rules" rows={2} />
                      </form>
                    </section>

                    <section className="panel overflow-hidden">
                      <div className="panel-header">
                        <h2 className="font-display text-sm font-semibold text-mist-50">Residence inventory</h2>
                        <span className="chip">{Array.isArray(data) ? data.length : 0} hostels</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-white/[0.02]"><tr><TH>Hostel</TH><TH>Type</TH><TH>Warden</TH><TH>Blocks / Rooms / Beds</TH><TH>Status</TH><TH>Action</TH></tr></thead>
                          <tbody className="divide-y divide-white/[0.05]">
                            {(data || []).map((hostel) => (
                              <tr key={hostel.id} className="transition-colors hover:bg-white/[0.02]">
                                <TD className="font-medium text-mist-100">{hostel.name}</TD>
                                <TD className="capitalize">{hostel.type}</TD>
                                <TD>{hostel.warden_name || 'Unassigned'}</TD>
                                <TD><span className="font-mono text-xs">{hostel.total_blocks} / {hostel.total_rooms} / {hostel.total_beds}</span></TD>
                                <TD><Badge status={hostel.is_active ? 'active' : 'inactive'} label={hostel.is_active ? 'Active' : 'Inactive'} /></TD>
                                <TD><button className="text-xs font-medium text-primary-500 hover:text-primary-400" onClick={() => toggleHostel(hostel)}>{hostel.is_active ? 'Deactivate' : 'Activate'}</button></TD>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </div>
                )}

                {section === 'blocks' && (
                  <div className="space-y-5">
                    <section className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="font-display text-sm font-semibold text-mist-50">Manage blocks</h2>
                          <p className="mt-0.5 text-[11px] text-mist-500">Select a hostel to view and extend its block structure</p>
                        </div>
                      </div>
                      <div className="space-y-4 p-5">
                        <select className="input-field max-w-md" value={selectedHostel} onChange={(event) => loadBlocksForHostel(event.target.value)}>
                          <option value="">Select a hostel</option>
                          {hostels.map((hostel) => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
                        </select>
                        <form onSubmit={createBlock} className="grid gap-3 sm:grid-cols-3">
                          <input type="hidden" name="hostel_id" value={selectedHostel} />
                          <input className="input-field" name="block_name" placeholder="Block name" required />
                          <input className="input-field" name="total_floors" type="number" min="1" defaultValue="1" required />
                          <button className="btn-primary" disabled={!selectedHostel || saving}>Add block</button>
                        </form>
                        <div className="space-y-2">
                          {(data || []).map((block) => (
                            <div key={block.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                              <span className="text-[13px] text-mist-200">
                                Block {block.block_name} · <span className="text-mist-500">{block.total_floors} floors · {block.total_rooms} rooms</span>
                              </span>
                              <div className="flex items-center gap-3">
                                <Badge status={block.is_active ? 'active' : 'inactive'} />
                                <button className="text-xs font-medium text-primary-500 hover:text-primary-400" onClick={() => toggleBlock(block)}>{block.is_active ? 'Deactivate' : 'Activate'}</button>
                              </div>
                            </div>
                          ))}
                          {selectedHostel && !(data || []).length && (
                            <p className="py-8 text-center text-sm text-mist-500">No blocks recorded for this hostel.</p>
                          )}
                        </div>
                      </div>
                    </section>
                  </div>
                )}

                {section === 'rooms' && (
                  <div className="space-y-5">
                    <section className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="font-display text-sm font-semibold text-mist-50">Add room and beds</h2>
                          <p className="mt-0.5 text-[11px] text-mist-500">Rooms automatically create their bed inventory</p>
                        </div>
                      </div>
                      <div className="grid gap-4 p-5 lg:grid-cols-[280px_1fr]">
                        <select className="input-field h-fit" value={selectedHostel} onChange={(event) => loadBlocksForHostel(event.target.value)}>
                          <option value="">Select hostel</option>
                          {hostels.map((hostel) => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
                        </select>
                        <form onSubmit={createRoom} className="grid gap-3 sm:grid-cols-2">
                          <select className="input-field" name="block_id" required defaultValue="">
                            <option value="">Select block</option>
                            {blocks.map((block) => <option key={block.id} value={block.id}>{block.block_name}</option>)}
                          </select>
                          <input className="input-field" name="room_number" placeholder="Room number" required />
                          <input className="input-field" name="floor" type="number" min="1" placeholder="Floor" required />
                          <select className="input-field" name="room_type" onChange={(event) => {
                            const capacity = event.currentTarget.form?.elements.namedItem('capacity')
                            if (capacity) capacity.value = ({ single: 1, double: 2, triple: 3 })[event.target.value]
                          }}>
                            <option value="single">Single</option>
                            <option value="double">Double</option>
                            <option value="triple">Triple</option>
                          </select>
                          <input className="input-field" name="capacity" type="number" defaultValue="1" readOnly aria-label="Bed capacity by room type" />
                          <input className="input-field" name="amenities" placeholder="Amenities, comma separated" />
                          <button className="btn-primary sm:col-span-2" disabled={!selectedHostel || !blocks.length || saving}>Create room and beds</button>
                        </form>
                      </div>
                    </section>

                    <section className="panel overflow-hidden">
                      <div className="panel-header">
                        <h2 className="font-display text-sm font-semibold text-mist-50">Room & bed register</h2>
                        <span className="chip">{Array.isArray(data) ? data.length : 0} rooms</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-white/[0.02]"><tr><TH>Hostel</TH><TH>Block</TH><TH>Room</TH><TH>Type</TH><TH>Beds</TH><TH>Bed status</TH></tr></thead>
                          <tbody className="divide-y divide-white/[0.05]">
                            {(data || []).map((room) => (
                              <tr key={room.id} className="align-top transition-colors hover:bg-white/[0.02]">
                                <TD>{room.hostel_name}</TD>
                                <TD>{room.block_name}</TD>
                                <TD className="font-mono text-xs">{room.room_number} · Floor {room.floor}</TD>
                                <TD className="capitalize">{room.room_type}</TD>
                                <TD>{room.bed_count}</TD>
                                <TD>
                                  <div className="flex flex-wrap gap-2">
                                    {room.beds?.map((bed) => (
                                      <label key={bed.id} className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2 py-1 text-[10px] text-mist-400">
                                        {bed.bed_number}
                                        <select
                                          className="rounded border border-white/10 bg-ink-800 px-1 py-0.5 text-[10px] text-mist-200"
                                          value={bed.status}
                                          disabled={bed.status === 'occupied'}
                                          onChange={(event) => updateBed(bed, event.target.value)}
                                        >
                                          <option value="available">Available</option>
                                          <option value="reserved">Reserved</option>
                                          <option value="maintenance">Maintenance</option>
                                        </select>
                                      </label>
                                    ))}
                                  </div>
                                </TD>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </div>
                )}

                {section === 'students' && (
                  <UserTable data={data} onToggle={toggleUser} title="Student accounts" />
                )}

                {(section === 'applications' || section === 'complaints') && (
                  <section className="panel overflow-hidden">
                    <div className="panel-header">
                      <h2 className="font-display text-sm font-semibold capitalize text-mist-50">{section}</h2>
                      <span className="chip">{Array.isArray(data) ? data.length : 0} records</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-white/[0.02]"><tr><TH>Student</TH><TH>{section === 'applications' ? 'Hostel' : 'Complaint'}</TH><TH>Status</TH><TH>Created</TH></tr></thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {(data || []).map((row) => (
                            <tr key={row.id} className="transition-colors hover:bg-white/[0.02]">
                              <TD className="font-medium text-mist-100">{row.student_name || '—'} {row.usn ? <span className="text-mist-600">({row.usn})</span> : ''}</TD>
                              <TD>{section === 'applications' ? row.hostel_name || '—' : `${row.title} · ${row.hostel_name || '—'}`}</TD>
                              <TD><Badge status={row.status} /></TD>
                              <TD className="text-mist-500">{row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}</TD>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {section === 'reports' && (
                  <section className="panel overflow-hidden">
                    <div className="panel-header">
                      <div>
                        <h2 className="font-display text-sm font-semibold text-mist-50">Hostel occupancy report</h2>
                        <p className="mt-0.5 text-[11px] text-mist-500">Campus-wide supply and utilisation</p>
                      </div>
                      <span className="chip">{Array.isArray(data) ? data.length : 0} hostels</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-white/[0.02]"><tr><TH>Hostel</TH><TH>Type</TH><TH>Blocks</TH><TH>Rooms</TH><TH>Beds</TH><TH>Occupied</TH><TH>Available</TH><TH>Active allocations</TH></tr></thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {(data || []).map((row) => (
                            <tr key={row.id} className="transition-colors hover:bg-white/[0.02]">
                              <TD className="font-medium text-mist-100">{row.name}</TD>
                              <TD className="capitalize">{row.type}</TD>
                              <TD>{row.blocks}</TD>
                              <TD>{row.rooms}</TD>
                              <TD>{row.beds}</TD>
                              <TD className="text-primary-500">{row.occupied_beds}</TD>
                              <TD className="text-emerald-300">{row.available_beds}</TD>
                              <TD>{row.active_allocations}</TD>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

function UserTable({ data, onToggle, title = 'Accounts' }) {
  return (
    <section className="panel overflow-hidden">
      <div className="panel-header">
        <h2 className="font-display text-sm font-semibold text-mist-50">{title}</h2>
        <span className="chip">{Array.isArray(data) ? data.length : 0} accounts</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-white/[0.02]"><tr><TH>Name</TH><TH>Email</TH><TH>Role / ID</TH><TH>Hostel / department</TH><TH>Status</TH><TH>Action</TH></tr></thead>
          <tbody className="divide-y divide-white/[0.05]">
            {(data || []).map((account) => (
              <tr key={account.id} className="transition-colors hover:bg-white/[0.02]">
                <TD className="font-medium text-mist-100">{account.full_name}</TD>
                <TD className="text-mist-400">{account.email}</TD>
                <TD className="capitalize">{account.role} · <span className="font-mono text-[11px] text-mist-500">{account.usn || account.employee_id || '—'}</span></TD>
                <TD>{account.hostel_name || account.department || account.category || '—'}</TD>
                <TD><Badge status={account.is_active ? 'active' : 'inactive'} label={account.is_active ? 'Active' : 'Inactive'} /></TD>
                <TD><button className="text-xs font-medium text-primary-500 hover:text-primary-400" onClick={() => onToggle(account)}>{account.is_active ? 'Deactivate' : 'Activate'}</button></TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!(data || []).length && (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <CheckCircleIcon className="h-7 w-7 text-mist-600" />
          <p className="mt-3 text-sm text-mist-400">No accounts in this view.</p>
        </div>
      )}
    </section>
  )
}
