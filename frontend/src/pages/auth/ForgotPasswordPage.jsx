import { Link } from 'react-router-dom'
import { AcademicCapIcon } from '@heroicons/react/24/outline'

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <AcademicCapIcon className="w-10 h-10 text-primary-600 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-gray-900">Forgot Password</h1>
          <p className="text-gray-500 text-sm mt-1">Password reset by email is not currently available.</p>
        </div>
        <p className="text-sm text-gray-600 text-center mb-6">
          Email delivery has not been configured. Please contact an administrator for help resetting your password.
        </p>
        <Link to="/login" className="btn-primary w-full block text-center py-2.5">Back to Login</Link>
      </div>
    </div>
  )
}
