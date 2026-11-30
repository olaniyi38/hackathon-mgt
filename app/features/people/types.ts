export type MemberRole = "admin" | "organizer" | "judge"
export type MemberStatus = "active" | "invited"

export interface Member {
  id: string
  name: string
  email: string
  role: MemberRole
  status: MemberStatus
  invitedAt: string
  joinedAt: string | null
}

export const ROLE_LABELS: Record<MemberRole, string> = {
  admin: "Administrator",
  organizer: "Organizer",
  judge: "Judge",
}
