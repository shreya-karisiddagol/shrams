import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { BuildingOffice2Icon, ChartBarIcon, ExclamationTriangleIcon, ShieldCheckIcon, UsersIcon } from '@heroicons/react/24/outline'
import { superAdminService } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'

const sections = ['dashboard', 'admins', 'hostels', 'settings']

export default function SuperAdminDashboard() {
  const [section, setSection] = useState('dashboard')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(null)
  const [registrationEnabled, setRegistrationEnabled] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      if (section === 'dashboard') setData((await superAdminService.getDashboard()).data.data)
      else if (section === 'admins') setData((await superAdminService.getAdmins()).data.data)
      else if (section === 'hostels') setData((await superAdminService.getHostels()).data.data)
      else {
        const settings = (await superAdminService.getSettings()).data.data
        const registration = settings.find(item => item.key === 'student_registration_enabled')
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

  const createAdmin = event => {
    event.preventDefault()
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form).entries())
    submit(() => superAdminService.createAdmin(payload), 'Admin account created.')
    form.reset()
  }

  const saveAdmin = event => {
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

  return (
    <div className="min-h-full bg-gray-50 p-4 sm:p-6 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-700">SHRAMS SYSTEM CONTROL</p>
          <h1 className="text-2xl font-bold text-gray-900">Super Admin</h1>
          <p className="text-sm text-gray-500">Manage administrator access and system-wide settings.</p>
        </div>
        <button onClick={load} className="btn-secondary" disabled={loading}>Refresh data</button>
      </header>

      <nav className="flex gap-2 overflow-x-auto pb-1">
        {sections.map(item => (
          <button key={item} onClick={() => setSection(item)}
            className={`px-3 py-2 rounded-lg text-sm font-medium capitalize whitespace-nowrap ${section === item ? 'bg-slate-800 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-slate-50'}`}>
            {item}
          </button>
        ))}
      </nav>

      {loading ? <LoadingSpinner text={`Loading ${section}...`} /> : (
        <>
          {section === 'dashboard' && data && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={ShieldCheckIcon} label="Administrators" value={data.admins} />
              <StatCard icon={UsersIcon} label="Students" value={data.students} />
              <StatCard icon={BuildingOffice2Icon} label="Hostels" value={data.hostels} />
              <StatCard icon={ChartBarIcon} label="Active allocations" value={data.active_allocations} />
              <StatCard icon={ExclamationTriangleIcon} label="Open complaints" value={data.open_complaints} />
              <StatCard icon={UsersIcon} label="Wardens" value={data.wardens} />
              <StatCard icon={UsersIcon} label="Maintenance staff" value={data.maintenance_staff} />
            </div>
          )}

          {section === 'admins' && (
            <div className="space-y-4">
              <section className="card">
                <h2 className="font-semibold text-gray-900 mb-4">Create Admin Account</h2>
                <form onSubmit={createAdmin} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input className="input-field" name="full_name" placeholder="Full name" required />
                  <input className="input-field" name="email" type="email" placeholder="Email" required />
                  <input className="input-field" name="phone" placeholder="Phone (optional)" />
                  <input className="input-field" name="password" type="password" minLength="8" placeholder="Temporary password (8+)" required />
                  <button className="btn-primary sm:col-span-2 lg:col-span-4" disabled={saving}>Create administrator</button>
                </form>
              </section>
              <section className="card overflow-x-auto">
                <h2 className="font-semibold text-gray-900 mb-4">Admin Accounts</h2>
                <table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{(data || []).map(admin => (
                    <tr key={admin.id} className="border-t">
                      <td className="py-3 font-medium">{admin.full_name}</td><td>{admin.email}</td><td>{admin.phone || '—'}</td><td>{admin.is_active ? 'Active' : 'Inactive'}</td>
                      <td className="flex gap-3 py-3">
                        <button className="text-slate-700 hover:underline" onClick={() => setEditing(admin)}>Edit</button>
                        <button className="text-slate-700 hover:underline" onClick={() => submit(
                          () => superAdminService.updateAdmin(admin.id, { is_active: !admin.is_active }),
                          `Admin ${admin.is_active ? 'deactivated' : 'activated'}.`
                        )}>{admin.is_active ? 'Deactivate' : 'Activate'}</button>
                      </td>
                    </tr>
                  ))}</tbody></table>
              </section>
              {editing && (
                <section className="card">
                  <h2 className="font-semibold text-gray-900 mb-4">Edit {editing.full_name}</h2>
                  <form onSubmit={saveAdmin} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input className="input-field" name="full_name" defaultValue={editing.full_name} required />
                    <input className="input-field" name="email" type="email" defaultValue={editing.email} required />
                    <input className="input-field" name="phone" defaultValue={editing.phone || ''} />
                    <select className="input-field" name="is_active" defaultValue={String(editing.is_active)}>
                      <option value="true">Active</option><option value="false">Inactive</option>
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
            <section className="card overflow-x-auto">
              <h2 className="font-semibold text-gray-900 mb-4">System-wide Hostels</h2>
              <table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Hostel</th><th>Type</th><th>Warden</th><th>Blocks</th><th>Rooms</th><th>Beds</th><th>Status</th></tr></thead>
                <tbody>{(data || []).map(hostel => <tr key={hostel.id} className="border-t">
                  <td className="py-3 font-medium">{hostel.name}</td><td className="capitalize">{hostel.type}</td><td>{hostel.warden_name || 'Unassigned'}</td>
                  <td>{hostel.blocks}</td><td>{hostel.rooms}</td><td>{hostel.beds}</td><td>{hostel.is_active ? 'Active' : 'Inactive'}</td>
                </tr>)}</tbody></table>
            </section>
          )}

          {section === 'settings' && (
            <section className="card max-w-2xl space-y-4">
              <div>
                <h2 className="font-semibold text-gray-900">Student Registration</h2>
                <p className="text-sm text-gray-500">Control whether unauthenticated users may create student accounts.</p>
              </div>
              <label className="flex items-center justify-between gap-4 border rounded-xl p-4 bg-white">
                <span className="font-medium text-sm">Allow student registration</span>
                <input type="checkbox" className="h-5 w-5 accent-slate-800" checked={registrationEnabled}
                  onChange={event => setRegistrationEnabled(event.target.checked)} />
              </label>
              <button onClick={saveSettings} className="btn-primary" disabled={saving}>Save setting</button>
              <p className="text-xs text-gray-500">This setting affects the registration API directly; access is not controlled by frontend visibility.</p>
            </section>
          )}
        </>
      )}
    </div>
  )
}
