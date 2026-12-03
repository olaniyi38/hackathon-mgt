import type { ParticipantProfile } from "~/features/participant/types"

export type ApplicationStatus = "pending" | "approved" | "rejected" | "withdrawn"
export type EligibilityResult = "meets" | "needs_review"
export type DecisionAction = "submitted" | "approved" | "rejected" | "withdrawn"

export interface EligibilityConfirmation {
  ruleId: string
  label: string
  confirmed: boolean
}

export interface ApplicationAnswer {
  questionId: string
  question: string
  answer: string
}

export interface DecisionEntry {
  id: string
  action: DecisionAction
  at: string
  actorName: string
  reason: string | null
}

export interface Application {
  id: string
  eventId: string
  name: string
  email: string
  participantAccountId?: string
  profileSnapshot?: ParticipantProfile
  appliedAt: string
  status: ApplicationStatus
  answers: ApplicationAnswer[]
  eligibility: EligibilityConfirmation[]
  teamId: string | null
  history: DecisionEntry[]
}

export const ELIGIBILITY_LABELS: Record<EligibilityResult, string> = {
  meets: "Meets",
  needs_review: "Needs review",
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
}
