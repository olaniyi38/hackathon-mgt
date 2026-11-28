import { Navigate, Outlet } from "react-router"

import { useSession } from "~/context/SessionContext"
import type { MemberRole } from "~/features/people/types"

interface RequireRoleProps {
  role: MemberRole
}

export default function RequireRole({ role }: RequireRoleProps) {
  const session = useSession()

  if (session.role !== role) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
