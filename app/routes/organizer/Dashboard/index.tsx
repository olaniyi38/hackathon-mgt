import { useSession } from "~/context/SessionContext"
import { canManageWorkspace } from "~/features/people/permissions"

import AdminDashboard from "./views/AdminDashboard"
import OrganizerDashboard from "./views/OrganizerDashboard"

export default function Dashboard() {
  const session = useSession()

  if (canManageWorkspace(session.role)) {
    return <AdminDashboard />
  }

  return <OrganizerDashboard />
}
