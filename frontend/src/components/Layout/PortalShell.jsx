import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Logo from '../common/Logo'
import {
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline'

function NavGroup({ group, collapsed, onNavigate }) {
  return (
    <div className="mb-5 last:mb-0">
      {group.label && !collapsed && (
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist-600">
          {group.label}
        </p>
      )}
      <div className="space-y-0.5">
        {group.items.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'} ${
                collapsed ? 'justify-center px-2' : ''
              }`
            }
          >
            {Icon && <Icon className="h-[18px] w-[18px] flex-shrink-0" />}
            {!collapsed && <span className="flex-1 truncate">{label}</span>}
            {!collapsed && badge !== undefined && badge !== null && badge !== 0 && (
              <span className="rounded-full bg-primary-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary-500">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

function SidebarBody({ navGroups, roleLabel, collapsed, onToggleCollapse, mobile, onNavigate, user, onLogout, profileTo }) {
  return (
    <div className="flex h-full flex-col">
      <div className={`flex items-center border-b border-white/[0.06] ${collapsed ? 'justify-center px-2 py-4' : 'justify-between px-4 py-4'}`}>
        <Logo size={34} withWordmark subtitle={roleLabel} compact={collapsed} />
        {!collapsed && !mobile && (
          <button
            onClick={onToggleCollapse}
            className="grid h-8 w-8 place-items-center rounded-lg text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
            title="Collapse sidebar"
          >
            <ChevronDoubleLeftIcon className="h-4 w-4" />
          </button>
        )}
        {mobile && (
          <button
            onClick={onNavigate}
            className="grid h-8 w-8 place-items-center rounded-lg text-mist-400 transition-colors hover:bg-white/[0.06] hover:text-mist-50"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      {collapsed && !mobile && (
        <button
          onClick={onToggleCollapse}
          className="mx-auto mt-3 grid h-7 w-7 place-items-center rounded-lg text-mist-600 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
          title="Expand sidebar"
        >
          <ChevronDoubleRightIcon className="h-4 w-4" />
        </button>
      )}

      <nav className={`no-scrollbar flex-1 overflow-y-auto py-4 ${collapsed ? 'px-2' : 'px-3'}`}>
        {navGroups.map((group, i) => (
          <NavGroup key={i} group={group} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className={`border-t border-white/[0.06] ${collapsed ? 'px-2 py-3' : 'px-3 py-3'}`}>
        {!collapsed ? (
          <>
            <NavLink
              to={profileTo}
              onClick={onNavigate}
              className="mb-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]"
            >
              <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-primary-500/10 text-sm font-semibold text-primary-500">
                {user?.full_name?.[0]?.toUpperCase() || 'S'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-mist-100">
                  {user?.full_name || 'Signed in'}
                </span>
                <span className="block truncate text-[11px] text-mist-500">
                  {user?.email || roleLabel}
                </span>
              </span>
            </NavLink>
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-mist-500 transition-colors hover:bg-white/[0.05] hover:text-mist-100"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              Sign out
            </button>
          </>
        ) : (
          <button
            onClick={onLogout}
            title="Sign out"
            className="mx-auto grid h-9 w-9 place-items-center rounded-xl text-mist-500 transition-colors hover:bg-white/[0.06] hover:text-mist-100"
          >
            <ArrowRightOnRectangleIcon className="h-[18px] w-[18px]" />
          </button>
        )}
      </div>
    </div>
  )
}

export default function PortalShell({
  navGroups = [],
  roleLabel = 'Portal',
  roleSubtitle,
  profileTo = '/',
  notificationTo,
  userMenuLinks = [],
  topbarStatus,
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('shrams_sidebar_collapsed') === '1'
    } catch {
      return false
    }
  })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem('shrams_sidebar_collapsed', collapsed ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [collapsed])

  useEffect(() => {
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-transparent">
      {/* Desktop rail */}
      <aside
        className={`hidden flex-shrink-0 border-r border-white/[0.07] bg-ink-900/55 shadow-[inset_-1px_0_0_rgba(246,206,134,0.035)] backdrop-blur-md transition-[width] duration-300 lg:flex lg:flex-col ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <SidebarBody
          navGroups={navGroups}
          roleLabel={roleLabel}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
          onNavigate={() => {}}
          user={user}
          onLogout={handleLogout}
          profileTo={profileTo}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-sm animate-fade-in" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex h-full w-[276px] flex-col border-r border-primary-500/15 bg-[linear-gradient(160deg,rgba(19,26,46,0.98),rgba(6,8,18,0.99))] shadow-lift animate-slide-in">
            <SidebarBody
              navGroups={navGroups}
              roleLabel={roleLabel}
              collapsed={false}
              mobile
              onToggleCollapse={() => {}}
              onNavigate={() => setMobileOpen(false)}
              user={user}
              onLogout={handleLogout}
              profileTo={profileTo}
            />
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 flex-shrink-0 items-center gap-3 border-b border-white/[0.07] bg-ink-950/35 px-4 backdrop-blur-md sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-ink-800 text-mist-300 lg:hidden"
            aria-label="Open navigation"
          >
            <Bars3Icon className="h-5 w-5" />
          </button>

          <div className="hidden min-w-0 items-center gap-3 sm:flex">
            <span className="font-display text-[13px] font-medium text-mist-200">{roleSubtitle || roleLabel}</span>
            <span className="h-3 w-px bg-white/10" />
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-mist-500">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-pulse-soft rounded-full bg-primary-500" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary-500" />
              </span>
              {topbarStatus || 'Systems operational'}
            </span>
          </div>

          <div className="flex-1" />

          {notificationTo && (
            <NavLink
              to={notificationTo}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-ink-800 text-mist-300 transition-colors hover:border-white/20 hover:text-mist-50"
              aria-label="Notifications"
            >
              <BellIcon className="h-[18px] w-[18px]" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary-500" />
            </NavLink>
          )}

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((value) => !value)}
              className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-ink-800/80 py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-white/[0.16]"
            >
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-500/10 text-xs font-semibold text-primary-500">
                {user?.full_name?.[0]?.toUpperCase() || 'S'}
              </span>
              <span className="hidden max-w-[120px] truncate text-xs font-medium text-mist-200 sm:block">
                {user?.full_name?.split(' ')[0] || 'Account'}
              </span>
              <ChevronDownIcon className={`h-3.5 w-3.5 text-mist-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-56 overflow-hidden rounded-xl border border-white/[0.1] bg-ink-850 p-1.5 shadow-lift animate-scale-in">
                <div className="border-b border-white/[0.06] px-3 py-2.5">
                  <p className="truncate text-sm font-medium text-mist-100">{user?.full_name}</p>
                  <p className="truncate text-[11px] text-mist-500">{user?.email}</p>
                </div>
                <NavLink
                  to={profileTo}
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-mist-50"
                >
                  <UserCircleIcon className="h-4 w-4" /> My profile
                </NavLink>
                {userMenuLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-mist-300 transition-colors hover:bg-white/[0.05] hover:text-mist-50"
                  >
                    {link.icon && <link.icon className="h-4 w-4" />}
                    {link.label}
                  </NavLink>
                ))}
                <button
                  onClick={handleLogout}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/10"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto">
          <div className="pointer-events-none fixed inset-x-0 top-16 h-72 bg-[radial-gradient(ellipse_at_top,rgba(246,206,134,0.05),transparent_68%)]" />
          <Outlet />
        </main>
      </div>
    </div>
  )
}
