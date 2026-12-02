import PortalShell from './PortalShell'
import {
  HomeIcon, UsersIcon, DocumentTextIcon, BuildingOfficeIcon,
  WrenchScrewdriverIcon, MegaphoneIcon, ChartBarIcon,
  UserGroupIcon, Square3Stack3DIcon, ArrowsRightLeftIcon,
} from '@heroicons/react/24/outline'

const navGroups = [
  {
    label: 'Command',
    items: [{ to: '/warden/dashboard', label: 'Dashboard', icon: HomeIcon }],
  },
  {
    label: 'Operations',
    items: [
      { to: '/warden/applications', label: 'Applications', icon: DocumentTextIcon },
      { to: '/warden/requests', label: 'Student Requests', icon: ArrowsRightLeftIcon },
      { to: '/warden/allocations', label: 'Allocations', icon: Square3Stack3DIcon },
    ],
  },
  {
    label: 'Campus',
    items: [
      { to: '/warden/students', label: 'Students', icon: UsersIcon },
      { to: '/warden/rooms', label: 'Rooms & Beds', icon: BuildingOfficeIcon },
      { to: '/warden/staff', label: 'Maintenance Staff', icon: UserGroupIcon },
    ],
  },
  {
    label: 'Service',
    items: [
      { to: '/warden/complaints', label: 'Complaints', icon: WrenchScrewdriverIcon },
      { to: '/warden/announcements', label: 'Announcements', icon: MegaphoneIcon },
      { to: '/warden/reports', label: 'Reports', icon: ChartBarIcon },
    ],
  },
]

export default function WardenLayout() {
  return (
    <PortalShell
      navGroups={navGroups}
      roleLabel="Warden Portal"
      roleSubtitle="Hostel Command Centre"
      profileTo="/warden/dashboard"
      topbarStatus="Hostel operations live"
    />
  )
}
