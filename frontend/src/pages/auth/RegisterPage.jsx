import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../../services/api'
import toast from 'react-hot-toast'
import { EyeIcon, EyeSlashIcon, CheckCircleIcon, ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline'
import Logo from '../../components/common/Logo'

const DEPARTMENTS = ['Computer Science', 'Information Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology', 'Mathematics', 'Physics', 'Hostel Administration', 'Other']
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8]
const GENDERS = ['male', 'female', 'other']

const STUDENT_STEPS = ['Basic Info', 'Academic Details', 'Guardian Info']

export function validateBasicInfo(form, showError) {
  const requiredFields = [form.full_name, form.email, form.phone, form.password, form.confirm_password]
  if (requiredFields.some((value) => typeof value !== 'string' || !value.trim())) {
    showError('Please fill in all required fields')
    return false
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    showError('Please enter a valid email address')
    return false
  }
  if (form.password.length < 6) {
    showError('Password must be at least 6 characters')
    return false
  }
  if (form.password !== form.confirm_password) {
    showError('Passwords do not match')
    return false
  }
  return true
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const role = 'student'
  const [step, setStep] = useState(0)
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: '', email: '', password: '', confirm_password: '', phone: '',
    usn: '', department: '', semester: '', gender: '', date_of_birth: '',
    address: '', parent_name: '', parent_phone: '', parent_email: '', emergency_contact: '', blood_group: '',
  })

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const steps = STUDENT_STEPS

  const validateStep = () => {
    if (step === 0) {
      return validateBasicInfo(form, (message) => toast.error(message))
    }
    if (role === 'student' && step === 1) {
      if (!form.usn || !form.department || !form.semester) {
        toast.error('USN, department and semester are required')
        return false
      }
    }
    return true
  }

  const next = () => { if (validateStep()) setStep((s) => s + 1) }
  const back = () => setStep((s) => s - 1)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateStep()) return
    if (!form.phone) return toast.error('Phone number is required')
    setLoading(true)
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        role,
        usn: form.usn.trim(),
        department: form.department || undefined,
        semester: form.semester ? parseInt(form.semester, 10) : undefined,
        gender: form.gender || undefined,
        date_of_birth: form.date_of_birth || undefined,
        blood_group: form.blood_group || undefined,
        address: form.address || undefined,
        parent_name: form.parent_name || undefined,
        parent_phone: form.parent_phone || undefined,
        parent_email: form.parent_email || undefined,
        emergency_contact: form.emergency_contact || undefined,
      }

      await authService.register(payload)
      toast.success('Student account created. Please sign in.')
      navigate('/login')
    } catch (err) {
      const validationErrors = err.response?.data?.errors
      const detail = validationErrors && Object.values(validationErrors)[0]
      toast.error(detail || err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden lg:grid lg:grid-cols-[440px_1fr]">
      {/* Context rail */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-40" />
        <div className="orbit-ring -left-40 top-1/3 h-[420px] w-[420px]" />
        <div className="pointer-events-none absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-primary-500/[0.10] blur-[110px]" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-warden-500/[0.06] blur-[100px]" />
        <div className="relative">
          <Logo size={42} withWordmark subtitle="Student Onboarding" />
        </div>

        <div className="relative">
          <p className="eyebrow mb-3">Admission sequence</p>
          <h1 className="celestial-serif text-[42px] font-medium leading-[1.02] tracking-tight text-mist-50">
            Your campus home
            <br />
            begins in <span className="gold-text italic">light.</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-mist-400">
            Complete the sequence to activate your student residency profile. Your details feed
            directly into the allocation engine.
          </p>
          <ol className="mt-8 space-y-3">
            {steps.map((label, i) => {
              const done = i < step
              const active = i === step
              return (
                <li
                  key={label}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-all ${
                    active
                      ? 'border-primary-500/30 bg-primary-500/[0.07]'
                      : done
                        ? 'border-white/[0.06] bg-white/[0.02]'
                        : 'border-transparent'
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg text-[11px] font-semibold ${
                      done
                        ? 'bg-primary-500 text-ink-950'
                        : active
                          ? 'border border-primary-500/40 text-primary-500'
                          : 'border border-white/10 text-mist-500'
                    }`}
                  >
                    {done ? <CheckCircleIcon className="h-4 w-4" /> : `0${i + 1}`}
                  </span>
                  <span className={`text-[13px] font-medium ${active || done ? 'text-mist-100' : 'text-mist-500'}`}>
                    {label}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>

        <p className="relative text-[11px] leading-relaxed text-mist-600">
          By continuing you agree to the campus residency policy and data processing terms.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen items-start justify-center px-5 py-8 sm:px-8 lg:items-center lg:py-12">
        <div className="w-full max-w-[560px] animate-fade-up">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo size={38} withWordmark subtitle="Student Onboarding" />
            <Link to="/login" className="text-xs font-medium text-mist-400 hover:text-mist-100">Sign in</Link>
          </div>

          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Step {step + 1} of {steps.length}</p>
              <h2 className="font-display text-[26px] font-semibold tracking-tight text-mist-50">
                {steps[step]}
              </h2>
            </div>
            <div className="flex gap-1.5">
              {steps.map((s, i) => (
                <span
                  key={s}
                  className={`h-1.5 rounded-full transition-all ${
                    i === step ? 'w-7 bg-primary-500' : i < step ? 'w-3 bg-primary-500/40' : 'w-3 bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="panel p-6 sm:p-7">
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <label className="label">Full name *</label>
                  <input
                    className="input-field"
                    value={form.full_name}
                    onChange={(e) => set('full_name', e.target.value)}
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div>
                  <label className="label">Official email *</label>
                  <input
                    type="email"
                    className="input-field"
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                    placeholder="you@university.edu"
                    required
                  />
                </div>
                <div>
                  <label className="label">Contact phone *</label>
                  <input
                    type="tel"
                    className="input-field"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Password *</label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        className="input-field pr-10"
                        value={form.password}
                        onChange={(e) => set('password', e.target.value)}
                        placeholder="Min 6 characters"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-mist-500 hover:text-mist-200"
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                      >
                        {showPass ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="label">Confirm password *</label>
                    <input
                      type="password"
                      className="input-field"
                      value={form.confirm_password}
                      onChange={(e) => set('confirm_password', e.target.value)}
                      placeholder="Repeat password"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {role === 'student' && step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="label">USN (University Seat Number) *</label>
                  <input
                    className="input-field font-mono uppercase tracking-wider"
                    value={form.usn}
                    onChange={(e) => set('usn', e.target.value.toUpperCase())}
                    placeholder="e.g. 1KT21CS001"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Department *</label>
                    <select
                      className="input-field"
                      value={form.department}
                      onChange={(e) => set('department', e.target.value)}
                      required
                    >
                      <option value="">Select department</option>
                      {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Current semester *</label>
                    <select
                      className="input-field"
                      value={form.semester}
                      onChange={(e) => set('semester', e.target.value)}
                      required
                    >
                      <option value="">Select semester</option>
                      {SEMESTERS.map((s) => <option key={s} value={s}>Semester {s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Gender</label>
                    <select
                      className="input-field capitalize"
                      value={form.gender}
                      onChange={(e) => set('gender', e.target.value)}
                    >
                      <option value="">Select gender</option>
                      {GENDERS.map((g) => <option key={g} value={g} className="capitalize">{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Date of birth</label>
                    <input
                      type="date"
                      className="input-field"
                      value={form.date_of_birth}
                      onChange={(e) => set('date_of_birth', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {role === 'student' && step === 2 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Blood group</label>
                    <select className="input-field" value={form.blood_group} onChange={(e) => set('blood_group', e.target.value)}>
                      <option value="">Select blood group</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Emergency contact</label>
                    <input className="input-field" value={form.emergency_contact} onChange={(e) => set('emergency_contact', e.target.value)} placeholder="Emergency phone" />
                  </div>
                </div>
                <div>
                  <label className="label">Address</label>
                  <textarea className="input-field resize-none" rows={2} value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Your home address" />
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-400">
                    Parent / Guardian
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label">Parent name</label>
                      <input className="input-field" value={form.parent_name} onChange={(e) => set('parent_name', e.target.value)} placeholder="Parent full name" />
                    </div>
                    <div>
                      <label className="label">Parent phone</label>
                      <input className="input-field" value={form.parent_phone} onChange={(e) => set('parent_phone', e.target.value)} placeholder="Parent phone" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="label">Parent email</label>
                    <input type="email" className="input-field" value={form.parent_email} onChange={(e) => set('parent_email', e.target.value)} placeholder="Parent email" />
                  </div>
                </div>
              </div>
            )}

            <div className="mt-7 flex gap-3 border-t border-white/[0.06] pt-5">
              {step > 0 && (
                <button type="button" onClick={back} className="btn-secondary flex-1">
                  <ArrowLeftIcon className="h-4 w-4" /> Back
                </button>
              )}
              {step < steps.length - 1 ? (
                <button type="button" onClick={next} className="btn-primary flex-1">
                  Continue <ArrowRightIcon className="h-4 w-4" />
                </button>
              ) : (
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" />
                      Creating account...
                    </>
                  ) : (
                    <>Create student account <ArrowRightIcon className="h-4 w-4" /></>
                  )}
                </button>
              )}
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-mist-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-500 hover:text-primary-400">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
