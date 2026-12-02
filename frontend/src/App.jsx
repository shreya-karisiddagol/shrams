import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './hooks/useAuth'

// Layouts
import StudentLayout from './components/Layout/StudentLayout'
import WardenLayout from './components/Layout/WardenLayout'

// Auth Pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard'
import ProfilePage from './pages/student/ProfilePage'
import ApplicationPage from './pages/student/ApplicationPage'
import ApplicationStatusPage from './pages/student/ApplicationStatusPage'
import AllocationPage from './pages/student/AllocationPage'
import ComplaintsPage from './pages/student/ComplaintsPage'
import NewComplaintPage from './pages/student/NewComplaintPage'
import NotificationsPage from './pages/student/NotificationsPage'
import AnnouncementsPage from './pages/student/AnnouncementsPage'
import ServicesPage from './pages/student/ServicesPage'

// Warden Pages
import WardenDashboard from './pages/warden/WardenDashboard'
import WardenApplicationsPage from './pages/warden/ApplicationsPage'
import AllocationsPage from './pages/warden/AllocationsPage'
import StudentsPage from './pages/warden/StudentsPage'
import RoomsPage from './pages/warden/RoomsPage'
import WardenComplaintsPage from './pages/warden/WardenComplaintsPage'
import StaffPage from './pages/warden/StaffPage'
import WardenAnnouncementsPage from './pages/warden/WardenAnnouncementsPage'
import ReportsPage from './pages/warden/ReportsPage'
import WardenRequestsPage from './pages/warden/WardenRequestsPage'

// Maintenance Pages & Layout
import MaintenanceLayout from './components/Layout/MaintenanceLayout'
import MaintenanceDashboard from './pages/maintenance/MaintenanceDashboard'
import MaintenanceTasksPage from './pages/maintenance/MaintenanceTasksPage'
import MaintenanceTaskDetailPage from './pages/maintenance/MaintenanceTaskDetailPage'
import MaintenanceHistoryPage from './pages/maintenance/MaintenanceHistoryPage'
import MaintenanceProfilePage from './pages/maintenance/MaintenanceProfilePage'

// Admin Portals
import AdminDashboard from './pages/admin/AdminDashboard'
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard'

import LoadingSpinner from './components/common/LoadingSpinner'
import CelestialBackground from './components/common/CelestialBackground'

// Protected Route wrapper
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner fullPage text="Loading..." />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect to their correct dashboard
    const dashboards = {
      student: '/student/dashboard',
      warden: '/warden/dashboard',
      maintenance: '/maintenance/dashboard',
      admin: '/admin/dashboard',
      super_admin: '/super-admin/dashboard',
    }
    return <Navigate to={dashboards[user?.role] || '/login'} replace />
  }
  return children
}

// Smart root redirect
function RootRedirect() {
  const { user, isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner fullPage text="Loading..." />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  const dashboards = {
    student: '/student/dashboard',
    warden: '/warden/dashboard',
    maintenance: '/maintenance/dashboard',
    admin: '/admin/dashboard',
    super_admin: '/super-admin/dashboard',
  }
  return <Navigate to={dashboards[user?.role] || '/login'} replace />
}

function AppRoutes() {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<RootRedirect />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Student Portal */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="application/new" element={<ApplicationPage />} />
        <Route path="application/status" element={<ApplicationStatusPage />} />
        <Route path="allocation" element={<AllocationPage />} />
        <Route path="complaints" element={<ComplaintsPage />} />
        <Route path="complaints/new" element={<NewComplaintPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="services" element={<ServicesPage />} />
      </Route>

      {/* Warden Portal */}
      <Route path="/warden" element={
        <ProtectedRoute allowedRoles={['warden']}>
          <WardenLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/warden/dashboard" replace />} />
        <Route path="dashboard" element={<WardenDashboard />} />
        <Route path="applications" element={<WardenApplicationsPage />} />
        <Route path="requests" element={<WardenRequestsPage />} />
        <Route path="allocations" element={<AllocationsPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="complaints" element={<WardenComplaintsPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="announcements" element={<WardenAnnouncementsPage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>

      {/* Maintenance Portal */}
      <Route path="/maintenance" element={
        <ProtectedRoute allowedRoles={['maintenance']}>
          <MaintenanceLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/maintenance/dashboard" replace />} />
        <Route path="dashboard" element={<MaintenanceDashboard />} />
        <Route path="tasks" element={<MaintenanceTasksPage />} />
        <Route path="tasks/:id" element={<MaintenanceTaskDetailPage />} />
        <Route path="history" element={<MaintenanceHistoryPage />} />
        <Route path="profile" element={<MaintenanceProfilePage />} />
      </Route>

      {/* Admin Portal */}
      <Route path="/admin/*" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/* Super Admin Portal */}
      <Route path="/super-admin/*" element={
        <ProtectedRoute allowedRoles={['super_admin']}>
          <SuperAdminDashboard />
        </ProtectedRoute>
      } />

      {/* 404 */}
      <Route path="*" element={
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
          <div className="pointer-events-none absolute inset-0 surface-grid opacity-[0.4]" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-500/[0.08] blur-3xl" />
          <div className="relative text-center animate-fade-up">
            <p className="celestial-serif text-[120px] font-medium leading-none tracking-tight text-primary-500/[0.16]">404</p>
            <p className="eyebrow">Signal lost</p>
            <p className="mt-3 font-display text-2xl font-semibold text-mist-50">This route does not exist</p>
            <p className="mt-2 text-sm text-mist-400">The page may have moved or you may not have access.</p>
            <a href="/" className="btn-primary mt-7">Return to dashboard</a>
          </div>
        </div>
      } />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CelestialBackground />
        <div className="relative z-10">
          <AppRoutes />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}
