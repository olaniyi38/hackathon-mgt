import { Navigate } from "react-router"

import { useSession } from "~/context/SessionContext"
import type { MemberRole } from "~/features/people/types"

const HOME_PATH_BY_ROLE: Record<MemberRole, string> = {
  admin: "/dashboard",
  organizer: "/dashboard",
  judge: "/assignments",
}

export default function RoleHome() {
  const session = useSession()
  return <Navigate to={HOME_PATH_BY_ROLE[session.role]} replace />
}
