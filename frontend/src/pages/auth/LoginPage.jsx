import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import {
  EyeIcon, EyeSlashIcon, ArrowRightIcon, ShieldCheckIcon, SparklesIcon, LockClosedIcon,
} from '@heroicons/react/24/outline'
import Logo from '../../components/common/Logo'

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'warden', label: 'Warden' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'admin', label: 'Administrator' },
  { value: 'super_admin', label: 'Super Admin' },
]

const ROLE_ROUTES = {
  student: '/student/dashboard',
  warden: '/warden/dashboard',
  maintenance: '/maintenance/dashboard',
  admin: '/admin/dashboard',
  super_admin: '/super-admin/dashboard',
}

const PILLARS = [
  ['One continuous residence record', 'Applications, allocation, occupancy and service history in a single luminous ledger.'],
  ['Live operational choreography', 'Wardens, maintenance crews and administrators act on the same real-time signal.'],
  ['Designed around the role', 'Every portal reveals exactly the instruments its operator needs.'],
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', role: 'student' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return toast.error('Please fill in all fields')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      toast.success(`Welcome back, ${user.full_name}!`)
      navigate(ROLE_ROUTES[user.role] || '/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden lg:grid lg:grid-cols-[1.06fr_0.94fr]">
      {/* Brand chamber */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-50" />
        <div className="orbit-ring left-[42%] top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 animate-orbit-slow" />
        <div className="orbit-ring left-[42%] top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 opacity-70" />
        <div className="pointer-events-none absolute -left-32 top-1/4 h-[440px] w-[440px] rounded-full bg-primary-500/[0.10] blur-[130px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-[360px] w-[360px] rounded-full bg-warden-500/[0.08] blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-[300px] w-[520px] rounded-full bg-violet-500/[0.05] blur-[120px]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent" />

        <div className="relative flex items-center justify-between">
          <Logo size={46} withWordmark subtitle="Celestial residence system" />
          <span className="chip border-primary-500/20 bg-primary-500/[0.06] text-primary-600">
            <span className="h-1 w-1 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(246,206,134,0.8)]" />
            Edition MMXXVI
          </span>
        </div>

        <div className="relative max-w-xl">
          <p className="eyebrow mb-6">The residence operating system</p>
          <h1 className="celestial-serif text-[58px] font-medium leading-[0.96] tracking-tight text-mist-50 xl:text-[76px]">
            A campus
            <br />
            written in
            <br />
            <span className="gold-text italic">starlight.</span>
          </h1>
          <p className="mt-7 max-w-[30rem] text-[15px] leading-relaxed text-mist-400">
            SHRAMS is the architectural layer between students and campus life — precise allocation,
            transparent operations and one source of truth for every room.
          </p>

          <div className="mt-10 space-y-4">
            {PILLARS.map(([title, copy], i) => (
              <div key={title} className="group flex gap-4">
                <span className="mt-1 font-mono text-[10px] font-medium text-primary-500/70">
                  0{i + 1}
                </span>
                <div className="border-l border-white/[0.08] pl-4 transition-colors group-hover:border-primary-500/30">
                  <p className="text-[13px] font-semibold text-mist-100">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-mist-500">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.14em] text-mist-500">
          <ShieldCheckIcon className="h-4 w-4 text-primary-500/80" />
          JWT-secured session · Role-based access control
        </div>
      </aside>

      {/* Access chamber */}
      <main className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-primary-500/[0.07] blur-3xl lg:hidden" />

        <div className="relative w-full max-w-[430px] animate-fade-up">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo size={40} withWordmark subtitle="Celestial system" />
          </div>

          <div className="panel p-6 sm:p-8">
            <div className="mb-7">
              <p className="eyebrow mb-2.5">Secure access</p>
              <h2 className="font-display text-[27px] font-semibold tracking-tight text-mist-50">
                Enter your workspace
              </h2>
              <p className="mt-1.5 text-sm text-mist-400">
                Authenticate to open your role chamber.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label">Portal</label>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                      className={`rounded-xl border px-2 py-2 text-[11px] font-medium transition-all ${
                        form.role === r.value
                          ? 'border-primary-500/45 bg-primary-500/10 text-primary-600 shadow-[inset_0_0_18px_rgba(246,206,134,0.07)]'
                          : 'border-white/[0.08] bg-ink-950/40 text-mist-400 hover:border-white/[0.18] hover:text-mist-200'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label" htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@university.edu"
                  className="input-field"
                  autoComplete="email"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="label" htmlFor="password">Password</label>
                  <Link
                    to="/forgot-password"
                    className="mb-2 text-[10px] font-medium uppercase tracking-[0.12em] text-primary-500 transition-colors hover:text-primary-400"
                  >
                    Forgot password
                  </Link>
                </div>
                <div className="relative">
                  <LockClosedIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500" />
                  <input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="input-field pl-10 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-mist-500 transition-colors hover:text-mist-200"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-mist-400">
                <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-ink-900" />
                Keep me signed in on this device
              </label>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? (
                  <>
                    <span className="relative h-4 w-4 animate-spin rounded-full border-2 border-[#1b1204]/30 border-t-[#1b1204]" />
                    Opening chamber...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="h-4 w-4" />
                    Enter workspace <ArrowRightIcon className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="divider" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-mist-600">New here</span>
              <div className="divider" />
            </div>

            <p className="text-center text-xs leading-relaxed text-mist-400">
              Students can create an account.{' '}
              <Link
                to="/register?role=student"
                className="font-semibold text-primary-500 transition-colors hover:text-primary-400"
              >
                Create student account
              </Link>
              <span className="mt-2 block text-[10px] leading-relaxed text-mist-600">
                Warden, maintenance and admin accounts are provisioned by administration.
              </span>
            </p>
          </div>

          <p className="mt-6 text-center text-[9px] font-medium uppercase tracking-[0.24em] text-mist-600">
            Obsidian architecture · Living light
          </p>
        </div>
      </main>
    </div>
  )
}
