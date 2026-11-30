import type { Application } from "~/features/applications/types"
import type { JudgeAssignment, Score } from "~/features/judging/types"
import type { Submission } from "~/features/submissions/types"
import type { Team } from "~/features/teams/types"
import type { HackathonEvent } from "~/features/events/types"
import type { Member } from "~/features/people/types"

export interface Company {
  id: string
  name: string
  slug: string
  logoDataUrl: string | null
  brandColor: string
  supportEmail: string
}

export interface StoreState {
  version: number
  company: Company
  members: Member[]
  events: HackathonEvent[]
  applications: Application[]
  teams: Team[]
  submissions: Submission[]
  assignments: JudgeAssignment[]
  scores: Score[]
  currentUserId: string
  currentOrganizerId: string
  currentJudgeId: string
}
