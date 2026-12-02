import PortalShell from './PortalShell'
import {
  HomeIcon, WrenchScrewdriverIcon, ClockIcon, UserIcon,
} from '@heroicons/react/24/outline'

const navGroups = [
  {
    label: 'Workspace',
    items: [
      { to: '/maintenance/dashboard', label: 'Dashboard', icon: HomeIcon },
      { to: '/maintenance/tasks', label: 'My Tasks', icon: WrenchScrewdriverIcon },
    ],
  },
  {
    label: 'Record',
    items: [
      { to: '/maintenance/history', label: 'Task History', icon: ClockIcon },
      { to: '/maintenance/profile', label: 'My Profile', icon: UserIcon },
    ],
  },
]

export default function MaintenanceLayout() {
  return (
    <PortalShell
      navGroups={navGroups}
      roleLabel="Maintenance"
      roleSubtitle="Field Operations"
      profileTo="/maintenance/profile"
      topbarStatus="Task queue synced"
    />
  )
}
