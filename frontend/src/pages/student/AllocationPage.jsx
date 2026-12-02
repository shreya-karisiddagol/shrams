import { useState, useEffect } from 'react'
import { studentService } from '../../services/api'
import toast from 'react-hot-toast'
import Badge from '../../components/common/Badge'
import Modal from '../../components/common/Modal'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import { BuildingOfficeIcon, ArrowsRightLeftIcon, ArrowRightOnRectangleIcon, TruckIcon, MapPinIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'

export default function AllocationPage() {
  const [allocation, setAllocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // 'room-change' | 'vacate' | 'transfer'
  const [form, setForm] = useState({})
  const [hostels, setHostels] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [requests, setRequests] = useState({ roomChange: [], vacating: [], transfer: [] })

  useEffect(() => {
    const load = async () => {
      try {
        const [allocRes, hostelsRes] = await Promise.all([
          studentService.getAllocation(),
          studentService.getHostels(),
        ])
        setAllocation(allocRes.data?.data)
        setHostels(hostelsRes.data?.data || [])
      } catch {}
      finally { setLoading(false) }
    }
    load()
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const closeModal = () => { setModal(null); setForm({}) }

  const submitRoomChange = async () => {
    if (!form.reason) return toast.error('Please provide a reason')
    setSubmitting(true)
    try {
      await studentService.roomChangeRequest({ ...form, current_allocation_id: allocation.id })
      toast.success('Room change request submitted!')
      closeModal()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit') }
    finally { setSubmitting(false) }
  }

  const submitVacating = async () => {
    if (!form.reason || !form.expected_vacating_date) return toast.error('Please fill all required fields')
    setSubmitting(true)
    try {
      await studentService.vacatingRequest({ ...form, allocation_id: allocation.id })
      toast.success('Vacating request submitted!')
      closeModal()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit') }
    finally { setSubmitting(false) }
  }

  const submitTransfer = async () => {
    if (!form.reason || !form.preferred_hostel_id) return toast.error('Please fill all fields')
    setSubmitting(true)
    try {
      await studentService.transferRequest({ ...form, current_allocation_id: allocation.id })
      toast.success('Transfer request submitted!')
      closeModal()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit') }
    finally { setSubmitting(false) }
  }

  if (loading) return <LoadingSpinner text="Loading allocation..." />

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 sm:p-6 lg:p-8 animate-fade-in">
      <PageHeader
        eyebrow="Residency"
        title="Room allocation"
        subtitle="Your assigned residence, amenities and accommodation requests."
      />

      {!allocation ? (
        <EmptyState
          icon={BuildingOfficeIcon}
          title="No Room Allocated Yet"
          description="Your room will be assigned after your hostel application is approved."
        />
      ) : (
        <>
          {/* Allocation Card */}
          <div className="celestial-panel">
            <div className="pointer-events-none absolute inset-0 surface-grid opacity-30" />
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary-500/[0.16] blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-44 w-64 rounded-full bg-warden-500/[0.08] blur-[90px]" />
            <div className="relative p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="chip"><BuildingOfficeIcon className="h-3.5 w-3.5 text-primary-500" /> Assigned residence</span>
                <Badge status={allocation.status} />
              </div>

              <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">Room</p>
                  <p className="celestial-serif text-6xl font-medium leading-none tracking-tight text-mist-50">{allocation.room_number}</p>
                </div>
                <div className="pb-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist-500">Bed</p>
                  <p className="numeric text-lg text-primary-500">{allocation.bed_number || '—'}</p>
                </div>
                <div className="pb-1">
                  <p className="flex items-center gap-1 text-[11px] text-mist-400"><MapPinIcon className="h-3.5 w-3.5" /> {allocation.hostel_name}</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
                {[
                  ['Hostel', allocation.hostel_name],
                  ['Block', allocation.block_name],
                  ['Floor', allocation.floor],
                  ['Room', allocation.room_number],
                  ['Bed', allocation.bed_number],
                  ['Type', allocation.room_type],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">{k}</p>
                    <p className="mt-1 truncate text-sm font-medium capitalize text-mist-100">{v || '—'}</p>
                  </div>
                ))}
              </div>
              {allocation.check_in_date && (
                <p className="mt-4 text-[11px] text-mist-500">Checked in · {format(new Date(allocation.check_in_date), 'dd MMMM yyyy')}</p>
              )}
            </div>
          </div>

          {/* Amenities */}
          {allocation.amenities?.length > 0 && (
            <div className="card">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="celestial-serif text-2xl font-medium text-mist-50">Room amenities</h3>
                <span className="eyebrow">Included</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {allocation.amenities.map(a => (
                  <span key={a} className="chip"><span className="h-1.5 w-1.5 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(246,206,134,0.8)]" />{a}</span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <button type="button" onClick={() => setModal('room-change')} className="celestial-panel group flex cursor-pointer items-center gap-3 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary-500/30">
              <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl border border-primary-500/15 bg-primary-500/[0.08] text-primary-500"><ArrowsRightLeftIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-semibold text-mist-100">Request room change</p>
                <p className="text-xs text-mist-500">Move to a different room</p>
              </div>
            </button>
            <button type="button" onClick={() => setModal('vacate')} className="celestial-panel group flex cursor-pointer items-center gap-3 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/25">
              <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-200"><ArrowRightOnRectangleIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-semibold text-mist-100">Request vacating</p>
                <p className="text-xs text-mist-500">Leave the hostel</p>
              </div>
            </button>
            <button type="button" onClick={() => setModal('transfer')} className="celestial-panel group flex cursor-pointer items-center gap-3 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-warden-500/25">
              <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl border border-warden-500/25 bg-warden-500/[0.08] text-warden-600"><TruckIcon className="h-5 w-5" /></div>
              <div>
                <p className="text-sm font-semibold text-mist-100">Request transfer</p>
                <p className="text-xs text-mist-500">Move to a different hostel</p>
              </div>
            </button>
          </div>
        </>
      )}

      {/* Room Change Modal */}
      <Modal isOpen={modal === 'room-change'} onClose={closeModal} title="Request Room Change">
        <div className="space-y-4">
          <div>
            <label className="label">Preferred Room Type</label>
            <select className="input-field" value={form.preferred_room_type || ''} onChange={e => set('preferred_room_type', e.target.value)}>
              <option value="">No preference</option>
              {['single','double','triple'].map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Reason for Change *</label>
            <textarea className="input-field resize-none" rows={4} value={form.reason || ''} onChange={e => set('reason', e.target.value)} placeholder="Explain why you need a room change..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
            <button onClick={submitRoomChange} disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Vacating Modal */}
      <Modal isOpen={modal === 'vacate'} onClose={closeModal} title="Request Vacating">
        <div className="space-y-4">
          <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3.5 text-sm leading-relaxed text-red-200">
            <span className="mt-0.5 text-red-300">⚠</span>
            <span>Once approved, your room will be released. This action cannot be undone.</span>
          </div>
          <div>
            <label className="label">Expected Vacating Date *</label>
            <input type="date" className="input-field" value={form.expected_vacating_date || ''} onChange={e => set('expected_vacating_date', e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>
          <div>
            <label className="label">Reason *</label>
            <textarea className="input-field resize-none" rows={4} value={form.reason || ''} onChange={e => set('reason', e.target.value)} placeholder="Why are you vacating the room?" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
            <button onClick={submitVacating} disabled={submitting} className="btn-danger flex-1">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Transfer Modal */}
      <Modal isOpen={modal === 'transfer'} onClose={closeModal} title="Request Hostel Transfer">
        <div className="space-y-4">
          <div>
            <label className="label">Preferred Hostel *</label>
            <select className="input-field" value={form.preferred_hostel_id || ''} onChange={e => set('preferred_hostel_id', e.target.value)}>
              <option value="">Select hostel</option>
              {hostels.filter(h => h.id !== allocation?.hostel_id).map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Reason *</label>
            <textarea className="input-field resize-none" rows={4} value={form.reason || ''} onChange={e => set('reason', e.target.value)} placeholder="Why do you want to transfer?" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={closeModal} className="btn-secondary flex-1">Cancel</button>
            <button onClick={submitTransfer} disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
