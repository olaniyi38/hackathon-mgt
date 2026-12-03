import type { ApplicationStatus } from "~/features/applications/types"
import type { HackathonEvent } from "~/features/events/types"

export interface ParticipantProfile {
  firstName: string
  lastName: string
  phone: string
  dateOfBirth: string
  gender: string
  address: string
  occupation: string
  fieldOfStudy: string
  degree: string
  experience: string
  preferredLanguage: string
}

export interface ParticipantAccount {
  id: string
  email: string
  profile: ParticipantProfile
  identityVerifiedAt: string | null
}

export interface ParticipantDraft {
  accountId: string
  eventId: string
  profile: ParticipantProfile
  answers: Record<string, string>
  eligibility: Record<string, boolean>
}

export type ParticipantApplicationStatus = "draft" | ApplicationStatus
export type ParticipantEventPhase = "upcoming" | "live" | "ended"

export interface ParticipantApplicationSummary {
  event: HackathonEvent
  organizer: string
  status: ParticipantApplicationStatus
  phase: ParticipantEventPhase
  applicationsOpen: boolean
}

export type JoinResolution =
  | { kind: "missing" | "invalid" | "unpublished" }
  | {
      kind: "closed" | "open"
      event: HackathonEvent
      organizer: string
      code: string
      applicationStatus: ParticipantApplicationStatus | null
    }

export type ParticipantSignInIntent = { kind: "join"; code: string } | { kind: "switcher" }

export interface ParticipantChallenge {
  email: string
  expiresAt: number
  resendAt: number
}

export type ParticipantInviteBlockReason = "rejected" | "withdrawn"

export interface ParticipantTeamInvitation {
  id: string
  eventId: string
  teamId: string
  email: string
  invitedByAccountId: string
  acceptedByAccountId?: string
  status: "pending" | "accepted" | "declined" | "blocked"
  blockReason?: ParticipantInviteBlockReason
  blockedAt?: string
  createdAt: string
}
