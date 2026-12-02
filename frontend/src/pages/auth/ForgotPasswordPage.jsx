import { Link } from 'react-router-dom'
import { KeyIcon, ArrowLeftIcon } from '@heroicons/react/24/outline'
import Logo from '../../components/common/Logo'

export default function ForgotPasswordPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10">
      <div className="pointer-events-none absolute inset-0 surface-grid opacity-40" />
      <div className="orbit-ring left-1/2 top-1/3 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 opacity-70" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-primary-500/[0.09] blur-[110px]" />

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-8 flex justify-center">
          <Logo size={42} withWordmark subtitle="Campus Operating System" />
        </div>

        <div className="panel p-8 text-center">
          <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-primary-500/25 bg-primary-500/10 text-primary-500">
            <KeyIcon className="h-6 w-6" />
          </div>
          <p className="eyebrow mb-2">Account recovery</p>
          <h1 className="celestial-serif text-3xl font-medium text-mist-50">Password reset unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed text-mist-400">
            Automated email delivery is not configured on this deployment. Contact a campus
            administrator to have your password reset securely.
          </p>

          <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-500">
              What to include
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-mist-400">
              Your registered email, full name and role (student, warden or maintenance) so the
              administrator can verify your identity.
            </p>
          </div>

          <Link to="/login" className="btn-primary mt-6 w-full">
            <ArrowLeftIcon className="h-4 w-4" /> Back to login
          </Link>
        </div>
      </div>
    </div>
  )
}
