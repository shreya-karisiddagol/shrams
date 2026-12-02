import PortalShell from './PortalShell'
import {
  HomeIcon, UserIcon, DocumentPlusIcon, DocumentCheckIcon,
  BuildingOfficeIcon, WrenchScrewdriverIcon, BellIcon,
  MegaphoneIcon, QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline'

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/student/dashboard', label: 'Dashboard', icon: HomeIcon },
      { to: '/student/profile', label: 'My Profile', icon: UserIcon },
    ],
  },
  {
    label: 'Accommodation',
    items: [
      { to: '/student/application/new', label: 'Apply for Hostel', icon: DocumentPlusIcon },
      { to: '/student/application/status', label: 'Application Status', icon: DocumentCheckIcon },
      { to: '/student/allocation', label: 'Room Allocation', icon: BuildingOfficeIcon },
    ],
  },
  {
    label: 'Campus Life',
    items: [
      { to: '/student/complaints', label: 'Complaints', icon: WrenchScrewdriverIcon },
      { to: '/student/notifications', label: 'Notifications', icon: BellIcon },
      { to: '/student/announcements', label: 'Announcements', icon: MegaphoneIcon },
      { to: '/student/services', label: 'Services & FAQs', icon: QuestionMarkCircleIcon },
    ],
  },
]

export default function StudentLayout() {
  return (
    <PortalShell
      navGroups={navGroups}
      roleLabel="Student Portal"
      roleSubtitle="Resident Workspace"
      profileTo="/student/profile"
      notificationTo="/student/notifications"
      topbarStatus="All services online"
    />
  )
}
