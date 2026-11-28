export type TeamMemberRole = "owner" | "member"
export type TeamMemberStatus = "joined" | "invited"
export type TeamStatus = "complete" | "incomplete" | "needs_attention"

export interface TeamMember {
  applicationId: string
  role: TeamMemberRole
  status: TeamMemberStatus
}

export interface Team {
  id: string
  eventId: string
  name: string
  members: TeamMember[]
}
