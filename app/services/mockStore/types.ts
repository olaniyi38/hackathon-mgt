import type { Application } from "~/features/applications/types"
import type { JudgeAssignment, Score } from "~/features/judging/types"
import type { Submission } from "~/features/submissions/types"
import type { Team } from "~/features/teams/types"
import type { HackathonEvent } from "~/features/events/types"
import type { Member } from "~/features/people/types"
import type {
  ParticipantAccount,
  ParticipantDraft,
  ParticipantTeamInvitation,
} from "~/features/participant/types"

import type { ParticipantResultPublication } from "~/features/participant/workspace"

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
  participantAccounts: ParticipantAccount[]
  participantDrafts: ParticipantDraft[]
  participantSessionAccountId: string | null
  participantJoinCodes: Record<string, string>
  participantTeamInvitations: ParticipantTeamInvitation[]
  participantResults: ParticipantResultPublication[]
  participantReadNotifications: Record<string, string[]>
  currentUserId: string
  currentOrganizerId: string
  currentJudgeId: string
}
