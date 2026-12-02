import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import {
  BuildingOffice2Icon, ChartBarIcon, ExclamationTriangleIcon, ShieldCheckIcon, UsersIcon,
  HomeIcon, Cog6ToothIcon, ArrowPathIcon, ArrowRightOnRectangleIcon,
  Bars3Icon, XMarkIcon, ChevronRightIcon, UserPlusIcon, PencilSquareIcon,
  CheckCircleIcon, WrenchScrewdriverIcon, AcademicCapIcon, GlobeAltIcon,
} from '@heroicons/react/24/outline'
import { superAdminService } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'
import CelestialBanner from '../../components/common/CelestialBanner'
import Badge from '../../components/common/Badge'
import Logo from '../../components/common/Logo'

const sections = [
  { key: 'dashboard', label: 'Overview', icon: HomeIcon, desc: 'System-wide snapshot' },
  { key: 'admins', label: 'Administrators', icon: ShieldCheckIcon, desc: 'Access governance' },
  { key: 'hostels', label: 'Hostels', icon: BuildingOffice2Icon, desc: 'Campus network' },
  { key: 'settings', label: 'Settings', icon: Cog6ToothIcon, desc: 'Platform policy' },
]

const TH = ({ children }) => (
  <th className="whitespace-nowrap px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-mist-500">{children}</th>
)
const TD = ({ children, className = '' }) => (
  <td className={`whitespace-nowrap px-4 py-3 text-[13px] text-mist-300 ${className}`}>{children}</td>
)

export default function SuperAdminDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [section, setSection] = useState('dashboard')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(null)
  const [registrationEnabled, setRegistrationEnabled] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const active = sections.find((item) => item.key === section) || sections[0]

  const load = async () => {
    setLoading(true)
    try {
      if (section === 'dashboard') setData((await superAdminService.getDashboard()).data.data)
      else if (section === 'admins') setData((await superAdminService.getAdmins()).data.data)
      else if (section === 'hostels') setData((await superAdminService.getHostels()).data.data)
      else {
        const settings = (await superAdminService.getSettings()).data.data
        const registration = settings.find((item) => item.key === 'student_registration_enabled')
        setRegistrationEnabled(registration?.value !== false)
        setData(settings)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to load ${section}.`)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [section])

  const submit = async (operation, success) => {
    setSaving(true)
    try {
      await operation()
      toast.success(success)
      setEditing(null)
      await load()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed.')
    } finally {
      setSaving(false)
    }
  }

  const createAdmin = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())
    submit(() => superAdminService.createAdmin(payload), 'Admin account created.')
    form.reset()
  }

  const saveAdmin = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())
    payload.is_active = payload.is_active === 'true'
    submit(() => superAdminService.updateAdmin(editing.id, payload), 'Admin account updated.')
  }

  const saveSettings = () => submit(
    () => superAdminService.updateSettings({ student_registration_enabled: registrationEnabled }),
    'System setting saved.'
  )

  const handleLogout = () => { logout(); navigate('/login') }

  const sectionNav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">
        <Logo size={34} withWordmark subtitle="System Control" />
        <button onClick={() => setSidebarOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-mist-400 hover:bg-white/[0.06] lg:hidden">
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">Root privileges</p>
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

        <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
          <div className="flex items-center gap-2 text-primary-500">
            <GlobeAltIcon className="h-4 w-4" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">Root access</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-mist-500">
            Changes here propagate across every hostel and administrator account.
          </p>
        </div>
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
          <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-teal-500/15 text-sm font-semibold text-teal-300">
            {user?.full_name?.[0]?.toUpperCase() || 'S'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-mist-100">{user?.full_name || 'Super admin'}</p>
            <p className="truncate text-[11px] text-mist-500">Root authority</p>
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
      <aside className="hidden w-[260px] flex-shrink-0 border-r border-white/[0.07] bg-ink-900/55 backdrop-blur-md lg:block">
        <div className="sticky top-0 h-screen">{sectionNav}</div>
      </aside>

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
            <span className="text-mist-600">System control</span>
            <ChevronRightIcon className="h-3 w-3 text-mist-600" />
            <span className="truncate font-medium text-mist-200">{active.label}</span>
          </div>
          <div className="flex-1" />
          <span className="hidden items-center gap-1.5 text-[11px] font-medium text-mist-500 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-500" /> Root session
          </span>
          <button onClick={load} disabled={loading} className="btn-secondary !px-3 !py-2 text-xs">
            <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-500/15 text-xs font-semibold text-teal-300">
            {user?.full_name?.[0]?.toUpperCase() || 'S'}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1400px] space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-teal-300/80">SHRAMS system control</p>
                <h1 className="page-title mt-2">{active.label}</h1>
                <p className="page-subtitle">{active.desc} · Manage administrator access and platform-wide policy.</p>
              </div>
              {section === 'admins' && (
                <span className="chip self-start">{Array.isArray(data) ? data.length : 0} administrators</span>
              )}
            </div>

            {loading ? <LoadingSpinner text={`Loading ${section}`} /> : (
              <>
                {section === 'dashboard' && data && (
                  <div className="space-y-6">
                    <CelestialBanner
                      eyebrow="System-wide control"
                      title="The whole universe, one instrument."
                      description="Administrative access, residence topology and platform policy converge in the highest chamber of SHRAMS."
                      metrics={[
                        { label: 'Administrators', value: data.admins, sub: 'Delegated access', tone: 'text-violet-200' },
                        { label: 'Students', value: data.students, sub: 'Resident accounts' },
                        { label: 'Hostels', value: data.hostels, sub: 'Campus network', tone: 'text-warden-600' },
                        { label: 'Active allocations', value: data.active_allocations, sub: 'Live residencies', tone: 'text-emerald-200' },
                      ]}
                    />
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <StatCard icon={ShieldCheckIcon} label="Administrators" value={data.admins} sub="Delegated access" iconBg="bg-violet-500/10" iconColor="text-violet-300" />
                      <StatCard icon={UsersIcon} label="Students" value={data.students} sub="Resident accounts" iconBg="bg-blue-500/10" iconColor="text-blue-300" />
                      <StatCard icon={BuildingOffice2Icon} label="Hostels" value={data.hostels} sub="Campus network" iconBg="bg-primary-500/10" iconColor="text-primary-500" />
                      <StatCard icon={ChartBarIcon} label="Active allocations" value={data.active_allocations} sub="Live residencies" iconBg="bg-teal-500/10" iconColor="text-teal-300" />
                      <StatCard icon={ExclamationTriangleIcon} label="Open complaints" value={data.open_complaints} sub="Service backlog" iconBg="bg-red-500/10" iconColor="text-red-300" />
                      <StatCard icon={UsersIcon} label="Wardens" value={data.wardens} sub="Hostel leadership" iconBg="bg-amber-500/10" iconColor="text-amber-300" />
                      <StatCard icon={WrenchScrewdriverIcon} label="Maintenance staff" value={data.maintenance_staff} sub="Field operators" iconBg="bg-orange-500/10" iconColor="text-orange-300" />
                      <StatCard icon={AcademicCapIcon} label="Student ratio" value={data.wardens ? `${Math.round((data.students || 0) / Math.max(data.wardens, 1))}:1` : '—'} sub="Students per warden" iconBg="bg-emerald-500/10" iconColor="text-emerald-300" />
                    </div>

                    <div className="grid gap-5 lg:grid-cols-3">
                      <section className="panel lg:col-span-2">
                        <div className="panel-header">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-mist-50">Platform composition</h2>
                            <p className="mt-0.5 text-[11px] text-mist-500">Human network and residence scale</p>
                          </div>
                        </div>
                        <div className="grid gap-3 p-5 sm:grid-cols-2">
                          {[
                            ['Students', data.students, 'bg-blue-400'],
                            ['Wardens', data.wardens, 'bg-amber-400'],
                            ['Maintenance staff', data.maintenance_staff, 'bg-orange-400'],
                            ['Administrators', data.admins, 'bg-violet-400'],
                            ['Hostels', data.hostels, 'bg-primary-500'],
                            ['Active allocations', data.active_allocations, 'bg-teal-400'],
                          ].map(([label, value, color]) => (
                            <div key={label} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                              <span className="flex items-center gap-2 text-xs text-mist-400">
                                <span className={`h-1.5 w-1.5 rounded-full ${color}`} /> {label}
                              </span>
                              <span className="numeric text-sm text-mist-100">{value ?? 0}</span>
                            </div>
                          ))}
                        </div>
                      </section>

                      <section className="panel">
                        <div className="panel-header">
                          <div>
                            <h2 className="font-display text-sm font-semibold text-mist-50">Platform status</h2>
                            <p className="mt-0.5 text-[11px] text-mist-500">Governance at a glance</p>
                          </div>
                        </div>
                        <div className="space-y-3 p-5">
                          <div className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3.5 py-3">
                            <span className="flex items-center gap-2 text-xs text-emerald-200"><CheckCircleIcon className="h-4 w-4" /> Allocation engine</span>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">Online</span>
                          </div>
                          <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                            <span className="flex items-center gap-2 text-xs text-mist-400"><ShieldCheckIcon className="h-4 w-4" /> JWT access control</span>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-mist-500">Enforced</span>
                          </div>
                          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-500">Service backlog</p>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-mist-500">
                              {data.open_complaints ?? 0} open complaints require attention across the campus network.
                            </p>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>
                )}

                {section === 'admins' && (
                  <div className="space-y-5">
                    <section className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="font-display text-sm font-semibold text-mist-50">Create administrator</h2>
                          <p className="mt-0.5 text-[11px] text-mist-500">Delegate scoped operations access</p>
                        </div>
                        <UserPlusIcon className="h-5 w-5 text-mist-500" />
                      </div>
                      <form onSubmit={createAdmin} className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
                        <input className="input-field" name="full_name" placeholder="Full name" required />
                        <input className="input-field" name="email" type="email" placeholder="Email" required />
                        <input className="input-field" name="phone" placeholder="Phone (optional)" />
                        <input className="input-field" name="password" type="password" minLength="8" placeholder="Temporary password (8+)" required />
                        <button className="btn-primary sm:col-span-2 lg:col-span-4" disabled={saving}>Create administrator</button>
                      </form>
                    </section>

                    <section className="panel overflow-hidden">
                      <div className="panel-header">
                        <h2 className="font-display text-sm font-semibold text-mist-50">Administrator accounts</h2>
                        <span className="chip">{Array.isArray(data) ? data.length : 0} accounts</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-white/[0.02]"><tr><TH>Name</TH><TH>Email</TH><TH>Phone</TH><TH>Status</TH><TH>Actions</TH></tr></thead>
                          <tbody className="divide-y divide-white/[0.05]">
                            {(data || []).map((admin) => (
                              <tr key={admin.id} className="transition-colors hover:bg-white/[0.02]">
                                <TD className="font-medium text-mist-100">{admin.full_name}</TD>
                                <TD className="text-mist-400">{admin.email}</TD>
                                <TD>{admin.phone || '—'}</TD>
                                <TD><Badge status={admin.is_active ? 'active' : 'inactive'} label={admin.is_active ? 'Active' : 'Inactive'} /></TD>
                                <TD>
                                  <div className="flex items-center gap-3">
                                    <button className="inline-flex items-center gap-1 text-xs font-medium text-primary-500 hover:text-primary-400" onClick={() => setEditing(admin)}>
                                      <PencilSquareIcon className="h-3.5 w-3.5" /> Edit
                                    </button>
                                    <button className="text-xs font-medium text-mist-400 hover:text-mist-100" onClick={() => submit(
                                      () => superAdminService.updateAdmin(admin.id, { is_active: !admin.is_active }),
                                      `Admin ${admin.is_active ? 'deactivated' : 'activated'}.`
                                    )}>{admin.is_active ? 'Deactivate' : 'Activate'}</button>
                                  </div>
                                </TD>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>

                    {editing && (
                      <section className="panel">
                        <div className="panel-header">
                          <h2 className="font-display text-sm font-semibold text-mist-50">Edit {editing.full_name}</h2>
                          <button onClick={() => setEditing(null)} className="text-xs text-mist-500 hover:text-mist-100">Cancel</button>
                        </div>
                        <form onSubmit={saveAdmin} className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
                          <input className="input-field" name="full_name" defaultValue={editing.full_name} required />
                          <input className="input-field" name="email" type="email" defaultValue={editing.email} required />
                          <input className="input-field" name="phone" defaultValue={editing.phone || ''} />
                          <select className="input-field" name="is_active" defaultValue={String(editing.is_active)}>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                          </select>
                          <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
                            <button className="btn-primary" disabled={saving}>Save changes</button>
                            <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                          </div>
                        </form>
                      </section>
                    )}
                  </div>
                )}

                {section === 'hostels' && (
                  <section className="panel overflow-hidden">
                    <div className="panel-header">
                      <div>
                        <h2 className="font-display text-sm font-semibold text-mist-50">System-wide hostels</h2>
                        <p className="mt-0.5 text-[11px] text-mist-500">Every residence registered on the platform</p>
                      </div>
                      <span className="chip">{Array.isArray(data) ? data.length : 0} hostels</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-white/[0.02]"><tr><TH>Hostel</TH><TH>Type</TH><TH>Warden</TH><TH>Blocks</TH><TH>Rooms</TH><TH>Beds</TH><TH>Status</TH></tr></thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {(data || []).map((hostel) => (
                            <tr key={hostel.id} className="transition-colors hover:bg-white/[0.02]">
                              <TD className="font-medium text-mist-100">{hostel.name}</TD>
                              <TD className="capitalize">{hostel.type}</TD>
                              <TD>{hostel.warden_name || 'Unassigned'}</TD>
                              <TD>{hostel.blocks}</TD>
                              <TD>{hostel.rooms}</TD>
                              <TD>{hostel.beds}</TD>
                              <TD><Badge status={hostel.is_active ? 'active' : 'inactive'} label={hostel.is_active ? 'Active' : 'Inactive'} /></TD>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {section === 'settings' && (
                  <div className="grid gap-5 lg:grid-cols-2">
                    <section className="panel">
                      <div className="panel-header">
                        <div>
                          <h2 className="font-display text-sm font-semibold text-mist-50">Student registration</h2>
                          <p className="mt-0.5 text-[11px] text-mist-500">Control whether unauthenticated users may create accounts</p>
                        </div>
                        <Cog6ToothIcon className="h-5 w-5 text-mist-500" />
                      </div>
                      <div className="space-y-4 p-5">
                        <label className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                          <span>
                            <span className="block text-[13px] font-medium text-mist-100">Allow student registration</span>
                            <span className="mt-0.5 block text-[11px] text-mist-500">Applies to the registration API directly.</span>
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={registrationEnabled}
                            onClick={() => setRegistrationEnabled((value) => !value)}
                            className={`relative h-6 w-11 flex-shrink-0 rounded-full border transition-colors ${registrationEnabled ? 'border-primary-500/50 bg-primary-500/25' : 'border-white/10 bg-white/[0.06]'}`}
                          >
                            <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${registrationEnabled ? 'left-[22px] bg-primary-500' : 'left-0.5 bg-mist-500'}`} />
                          </button>
                        </label>
                        <button onClick={saveSettings} className="btn-primary" disabled={saving}>Save setting</button>
                        <p className="text-[11px] leading-relaxed text-mist-600">
                          This setting affects the registration API directly; access is not controlled by frontend visibility.
                        </p>
                      </div>
                    </section>

                    <section className="panel">
                      <div className="panel-header">
                        <h2 className="font-display text-sm font-semibold text-mist-50">Platform constants</h2>
                      </div>
                      <div className="space-y-3 p-5">
                        {[
                          ['Authentication', 'JWT bearer tokens'],
                          ['Access model', 'Role-based control'],
                          ['Registration', registrationEnabled ? 'Open to students' : 'Provisioned by admin'],
                          ['Data source', 'Live database'],
                        ].map(([label, value]) => (
                          <div key={label} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-3">
                            <span className="text-xs text-mist-400">{label}</span>
                            <span className="text-[11px] font-medium text-mist-200">{value}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
