import ProtectedRoute from '../components/ProtectedRoute'
import StaffHotelsIndex from '../pages/staff/hotels/Index'
import StaffHotelsApply from '../pages/staff/hotels/Apply'
import MyApplications from '../pages/staff/MyApplications'
import CleanerDashboard from '../pages/cleaner/Dashboard'
import CleanerCompleteRoom from '../pages/cleaner/CompleteRoom'
import InspectorDashboard from '../pages/inspector/Dashboard'
import InspectorInspectRoom from '../pages/inspector/InspectRoom'

// Browse/apply/my-applications routes are open to cleaner, inspector and receptionist (web.php: role:cleaner,inspector,receptionist group).
const staffBrowseRoles = ['cleaner', 'inspector', 'receptionist']

export default [
  { path: '/staff/hotels', element: <ProtectedRoute roles={staffBrowseRoles}><StaffHotelsIndex /></ProtectedRoute> },
  { path: '/staff/hotels/:id/apply', element: <ProtectedRoute roles={staffBrowseRoles}><StaffHotelsApply /></ProtectedRoute> },
  { path: '/staff/my-applications', element: <ProtectedRoute roles={staffBrowseRoles}><MyApplications /></ProtectedRoute> },
  { path: '/cleaner/dashboard', element: <ProtectedRoute roles={['cleaner']}><CleanerDashboard /></ProtectedRoute> },
  { path: '/cleaner/rooms/:id/complete', element: <ProtectedRoute roles={['cleaner']}><CleanerCompleteRoom /></ProtectedRoute> },
  { path: '/inspector/dashboard', element: <ProtectedRoute roles={['inspector']}><InspectorDashboard /></ProtectedRoute> },
  { path: '/inspector/rooms/:id/inspect', element: <ProtectedRoute roles={['inspector']}><InspectorInspectRoom /></ProtectedRoute> },
]
