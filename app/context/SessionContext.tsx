import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { useNavigate } from "react-router"

import { ROLE_LABELS, type Member, type MemberRole } from "~/features/people/types"
import { getRoleHomePath } from "~/features/people/permissions"
import { useMembersQuery } from "~/hooks/usePeople"
import { readStore } from "~/services/mockStore/store"

export const ROLE_STORAGE_KEY = "hackathon-mgt.role"
export const DEFAULT_ROLE: MemberRole = "admin"

interface SessionValue {
  role: MemberRole
  currentUser: Member | null
  setRole: (role: MemberRole) => void
}

const SessionContext = createContext<SessionValue | null>(null)

/**
 * Narrows a stored string to a member role.
 * @param value - Raw stored value.
 * @return True when the value is a known role.
 */
function isMemberRole(value: string | null): value is MemberRole {
  return value !== null && Object.keys(ROLE_LABELS).includes(value)
}

/**
 * Reads the persisted role, falling back to the default.
 * @return The saved role.
 */
function loadStoredRole(): MemberRole {
  try {
    const stored = localStorage.getItem(ROLE_STORAGE_KEY)
    return isMemberRole(stored) ? stored : DEFAULT_ROLE
  } catch {
    return DEFAULT_ROLE
  }
}

/**
 * Persists the role, ignoring storage failures.
 * @param role - Role to save.
 */
function saveRole(role: MemberRole): void {
  try {
    localStorage.setItem(ROLE_STORAGE_KEY, role)
  } catch {
    // The in-memory role still applies for this session.
  }
}

interface SessionProviderProps {
  children: ReactNode
}

export function SessionProvider({ children }: SessionProviderProps) {
  const navigate = useNavigate()
  const [role, setRoleState] = useState<MemberRole>(loadStoredRole)
  const membersQuery = useMembersQuery()

  const currentUser = useMemo(() => {
    const { currentUserId, currentOrganizerId, currentJudgeId } = readStore()
    const userIdByRole: Record<MemberRole, string> = {
      admin: currentUserId,
      organizer: currentOrganizerId,
      judge: currentJudgeId,
    }
    const activeUserId = userIdByRole[role]
    return membersQuery.data?.find((member) => member.id === activeUserId) ?? null
  }, [membersQuery.data, role])

  const setRole = useCallback(
    (nextRole: MemberRole) => {
      setRoleState(nextRole)
      saveRole(nextRole)
      navigate(getRoleHomePath(nextRole))
    },
    [navigate],
  )

  const value = useMemo(() => ({ role, currentUser, setRole }), [role, currentUser, setRole])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionValue {
  const session = useContext(SessionContext)

  if (!session) {
    throw new Error("useSession must be used inside SessionProvider")
  }

  return session
}
