import { Navigate, Outlet } from "react-router"

import { useSession } from "~/context/SessionContext"
import type { MemberRole } from "~/features/people/types"

interface RequireRoleProps {
  roles: MemberRole[]
}

export default function RequireRole({ roles }: RequireRoleProps) {
  const session = useSession()

  if (!roles.includes(session.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
