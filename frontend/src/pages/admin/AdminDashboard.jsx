import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import {
  AcademicCapIcon, BuildingOffice2Icon, WrenchScrewdriverIcon, ClipboardDocumentListIcon,
  ExclamationTriangleIcon, HomeModernIcon, UsersIcon, ChartBarIcon,
} from '@heroicons/react/24/outline'
import { adminService } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import StatCard from '../../components/common/StatCard'

const sections = ['dashboard', 'students', 'staff', 'hostels', 'blocks', 'rooms', 'applications', 'complaints', 'reports']
const readable = value => String(value || '').replaceAll('_', ' ')
const listData = response => {
  const data = response?.data?.data
  return Array.isArray(data) ? data : data?.users || data?.rooms || data?.applications || data?.complaints || []
}

export default function AdminDashboard() {
  const [section, setSection] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [hostels, setHostels] = useState([])
  const [blocks, setBlocks] = useState([])
  const [selectedHostel, setSelectedHostel] = useState('')
  const [saving, setSaving] = useState(false)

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

  const createStaff = event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    mutate(async () => adminService.createStaff(payload), 'Staff account created.')
    event.currentTarget.reset()
  }

  const createHostel = event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    payload.facilities = payload.facilities ? payload.facilities.split(',').map(item => item.trim()).filter(Boolean) : []
    mutate(async () => adminService.createHostel(payload), 'Hostel created.')
    event.currentTarget.reset()
  }

  const createBlock = event => {
    event.preventDefault()
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries())
    mutate(async () => adminService.createBlock(payload), 'Block created.')
    event.currentTarget.reset()
  }

  const createRoom = event => {
    event.preventDefault()
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries())
    payload.capacity = Number(payload.capacity)
    payload.floor = Number(payload.floor)
    payload.amenities = payload.amenities ? payload.amenities.split(',').map(item => item.trim()).filter(Boolean) : []
    mutate(async () => adminService.createRoom(payload), 'Room and beds created.')
    event.currentTarget.reset()
  }

  const loadBlocksForHostel = async hostelId => {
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

  const toggleUser = user => mutate(
    () => adminService.updateUser(user.id, { is_active: !user.is_active }),
    `Account ${user.is_active ? 'deactivated' : 'activated'}.`
  )

  const toggleHostel = hostel => mutate(
    () => adminService.updateHostel(hostel.id, { is_active: !hostel.is_active }),
    `Hostel ${hostel.is_active ? 'deactivated' : 'activated'}.`
  )

  const toggleBlock = block => mutate(
    () => adminService.updateBlock(block.id, { is_active: !block.is_active }),
    `Block ${block.is_active ? 'deactivated' : 'activated'}.`
  )

  const updateBed = (bed, status) => mutate(
    () => adminService.updateBed(bed.id, { status }),
    'Bed status updated.'
  )

  return (
    <div className="min-h-full bg-gray-50 p-4 sm:p-6 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-purple-700">SHRAMS ADMINISTRATION</p>
          <h1 className="text-2xl font-bold text-gray-900">Operations Console</h1>
          <p className="text-sm text-gray-500">Manage hostel operations, staff, and student records.</p>
        </div>
        <button onClick={load} className="btn-secondary" disabled={loading}>Refresh data</button>
      </header>

      <nav className="flex gap-2 overflow-x-auto pb-1">
        {sections.map(item => (
          <button key={item} onClick={() => setSection(item)}
            className={`px-3 py-2 rounded-lg text-sm font-medium capitalize whitespace-nowrap ${section === item ? 'bg-purple-700 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-purple-50'}`}>
            {item}
          </button>
        ))}
      </nav>

      {loading ? <LoadingSpinner text={`Loading ${section}...`} /> : (
        <>
          {section === 'dashboard' && data && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={AcademicCapIcon} label="Students" value={data.students} />
              <StatCard icon={UsersIcon} label="Wardens" value={data.wardens} />
              <StatCard icon={WrenchScrewdriverIcon} label="Maintenance staff" value={data.maintenance_staff} />
              <StatCard icon={BuildingOffice2Icon} label="Active hostels" value={data.active_hostels} />
              <StatCard icon={ClipboardDocumentListIcon} label="Pending applications" value={data.pending_applications} />
              <StatCard icon={ExclamationTriangleIcon} label="Open complaints" value={data.open_complaints} />
              <StatCard icon={HomeModernIcon} label="Available beds" value={data.available_beds} />
              <StatCard icon={ChartBarIcon} label="Active allocations" value={data.active_allocations} />
            </div>
          )}

          {section === 'staff' && (
            <section className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Create Warden or Maintenance Account</h2>
              <form onSubmit={createStaff} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input className="input-field" name="full_name" placeholder="Full name" required />
                <input className="input-field" name="email" type="email" placeholder="Email" required />
                <input className="input-field" name="phone" placeholder="Phone" />
                <input className="input-field" name="password" type="password" minLength="8" placeholder="Temporary password (8+)" required />
                <select className="input-field" name="role" required defaultValue="warden">
                  <option value="warden">Warden</option><option value="maintenance">Maintenance</option>
                </select>
                <select className="input-field" name="hostel_id" defaultValue="" onChange={event => loadBlocksForHostel(event.target.value)}>
                  <option value="">Choose hostel (required for warden)</option>
                  {hostels.map(hostel => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
                </select>
                <select className="input-field" name="assigned_block_id" defaultValue="">
                  <option value="">Maintenance block (optional)</option>
                  {blocks.map(block => <option key={block.id} value={block.id}>{block.block_name}</option>)}
                </select>
                <input className="input-field" name="category" placeholder="Trade / category" />
                <button className="btn-primary" disabled={saving}>Create staff account</button>
              </form>
              <p className="text-xs text-gray-500 mt-2">Maintenance staff may optionally be assigned a block after creation in their profile.</p>
            </section>
          )}

          {section === 'hostels' && (
            <section className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Add Hostel</h2>
              <form onSubmit={createHostel} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input className="input-field" name="name" placeholder="Hostel name" required />
                <select className="input-field" name="type"><option value="boys">Boys</option><option value="girls">Girls</option></select>
                <input className="input-field" name="address" placeholder="Address" />
                <input className="input-field" name="total_capacity" type="number" min="0" placeholder="Capacity (optional)" />
                <input className="input-field" name="facilities" placeholder="Facilities, comma separated" />
                <button className="btn-primary" disabled={saving}>Add hostel</button>
                <textarea className="input-field sm:col-span-2 lg:col-span-3" name="rules" placeholder="Hostel rules" />
              </form>
              <div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Hostel</th><th>Type</th><th>Warden</th><th>Blocks / Rooms / Beds</th><th>Status</th><th /></tr></thead>
                <tbody>{(data || []).map(hostel => <tr key={hostel.id} className="border-t">
                  <td className="py-3 font-medium">{hostel.name}</td><td className="capitalize">{hostel.type}</td><td>{hostel.warden_name || 'Unassigned'}</td>
                  <td>{hostel.total_blocks} / {hostel.total_rooms} / {hostel.total_beds}</td><td>{hostel.is_active ? 'Active' : 'Inactive'}</td>
                  <td><button className="text-purple-700 hover:underline" onClick={() => toggleHostel(hostel)}>{hostel.is_active ? 'Deactivate' : 'Activate'}</button></td>
                </tr>)}</tbody></table></div>
            </section>
          )}

          {section === 'blocks' && (
            <section className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Manage Blocks</h2>
              <select className="input-field max-w-md" value={selectedHostel} onChange={event => loadBlocksForHostel(event.target.value)}>
                <option value="">Select a hostel</option>{hostels.map(hostel => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
              </select>
              <form onSubmit={createBlock} className="grid gap-3 sm:grid-cols-3">
                <input type="hidden" name="hostel_id" value={selectedHostel} />
                <input className="input-field" name="block_name" placeholder="Block name" required />
                <input className="input-field" name="total_floors" type="number" min="1" defaultValue="1" required />
                <button className="btn-primary" disabled={!selectedHostel || saving}>Add block</button>
              </form>
              <div className="space-y-2">{(data || []).map(block => <div key={block.id} className="flex justify-between border rounded-xl p-3 bg-white">
                <span>Block {block.block_name} · {block.total_floors} floors · {block.total_rooms} rooms · {block.is_active ? 'Active' : 'Inactive'}</span>
                <button className="text-purple-700 hover:underline" onClick={() => toggleBlock(block)}>{block.is_active ? 'Deactivate' : 'Activate'}</button>
              </div>)}</div>
            </section>
          )}

          {section === 'rooms' && (
            <section className="card space-y-4">
              <h2 className="font-semibold text-gray-900">Add Room and Beds</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <select className="input-field" value={selectedHostel} onChange={event => loadBlocksForHostel(event.target.value)}>
                  <option value="">Select hostel</option>{hostels.map(hostel => <option key={hostel.id} value={hostel.id}>{hostel.name}</option>)}
                </select>
                <form onSubmit={createRoom} className="grid gap-3 sm:grid-cols-2">
                  <select className="input-field" name="block_id" required defaultValue=""><option value="">Select block</option>{blocks.map(block => <option key={block.id} value={block.id}>{block.block_name}</option>)}</select>
                  <input className="input-field" name="room_number" placeholder="Room number" required />
                  <input className="input-field" name="floor" type="number" min="1" placeholder="Floor" required />
                  <select className="input-field" name="room_type" onChange={event => {
                    const capacity = event.currentTarget.form?.elements.namedItem('capacity')
                    if (capacity) capacity.value = ({ single: 1, double: 2, triple: 3 })[event.target.value]
                  }}>
                    <option value="single">Single</option><option value="double">Double</option><option value="triple">Triple</option>
                  </select>
                  <input className="input-field" name="capacity" type="number" defaultValue="1" readOnly aria-label="Bed capacity by room type" />
                  <input className="input-field" name="amenities" placeholder="Amenities, comma separated" />
                  <button className="btn-primary sm:col-span-2" disabled={!selectedHostel || !blocks.length || saving}>Create room and beds</button>
                </form>
              </div>
              <div className="overflow-x-auto"><table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Hostel</th><th>Block</th><th>Room</th><th>Type</th><th>Beds</th><th>Bed status</th></tr></thead>
                <tbody>{(data || []).map(room => <tr key={room.id} className="border-t align-top">
                  <td className="py-3">{room.hostel_name}</td><td>{room.block_name}</td><td>{room.room_number} · Floor {room.floor}</td><td className="capitalize">{room.room_type}</td><td>{room.bed_count}</td>
                  <td><div className="flex flex-wrap gap-2">{room.beds?.map(bed => <label key={bed.id} className="text-xs flex items-center gap-1">
                    {bed.bed_number}<select className="border rounded p-1" value={bed.status} disabled={bed.status === 'occupied'} onChange={event => updateBed(bed, event.target.value)}>
                      <option value="available">Available</option><option value="reserved">Reserved</option><option value="maintenance">Maintenance</option>
                    </select>
                  </label>)}</div></td>
                </tr>)}</tbody></table></div>
            </section>
          )}

          {(section === 'students' || section === 'staff') && (
            <section className="card overflow-x-auto">
              {section === 'students' && <h2 className="font-semibold text-gray-900 mb-4">Student Accounts</h2>}
              <table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Name</th><th>Email</th><th>Role / ID</th><th>Hostel / department</th><th>Status</th><th /></tr></thead>
                <tbody>{(data || []).map(user => <tr key={user.id} className="border-t">
                  <td className="py-3 font-medium">{user.full_name}</td><td>{user.email}</td><td className="capitalize">{user.role} · {user.usn || user.employee_id || '—'}</td>
                  <td>{user.hostel_name || user.department || user.category || '—'}</td><td>{user.is_active ? 'Active' : 'Inactive'}</td>
                  <td><button className="text-purple-700 hover:underline" onClick={() => toggleUser(user)}>{user.is_active ? 'Deactivate' : 'Activate'}</button></td>
                </tr>)}</tbody></table>
            </section>
          )}

          {(section === 'applications' || section === 'complaints') && (
            <section className="card overflow-x-auto">
              <h2 className="font-semibold text-gray-900 mb-4 capitalize">{section}</h2>
              <table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Student</th><th>{section === 'applications' ? 'Hostel' : 'Complaint'}</th><th>Status</th><th>Created</th></tr></thead>
                <tbody>{(data || []).map(row => <tr key={row.id} className="border-t">
                  <td className="py-3">{row.student_name || '—'} {row.usn ? `(${row.usn})` : ''}</td>
                  <td>{section === 'applications' ? row.hostel_name || '—' : `${row.title} · ${row.hostel_name || '—'}`}</td>
                  <td className="capitalize">{readable(row.status)}</td><td>{row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}</td>
                </tr>)}</tbody></table>
            </section>
          )}

          {section === 'reports' && (
            <section className="card overflow-x-auto">
              <h2 className="font-semibold text-gray-900 mb-4">Hostel occupancy report</h2>
              <table className="min-w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="py-2">Hostel</th><th>Type</th><th>Blocks</th><th>Rooms</th><th>Beds</th><th>Occupied</th><th>Available</th><th>Active allocations</th></tr></thead>
                <tbody>{(data || []).map(row => <tr key={row.id} className="border-t"><td className="py-3">{row.name}</td><td className="capitalize">{row.type}</td><td>{row.blocks}</td><td>{row.rooms}</td><td>{row.beds}</td><td>{row.occupied_beds}</td><td>{row.available_beds}</td><td>{row.active_allocations}</td></tr>)}</tbody></table>
            </section>
          )}
        </>
      )}
    </div>
  )
}
