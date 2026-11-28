export type EventStatus = "draft" | "published" | "ongoing" | "completed"
export type EventFormat = "online" | "in_person" | "hybrid"
export type SetupStepId = "details" | "participation" | "modules" | "submissions" | "review"
export type SetupStepState = "not_started" | "in_progress" | "complete" | "has_errors"

export interface Track {
  id: string
  name: string
  description: string
}

export interface ApplicationQuestion {
  id: string
  text: string
  required: boolean
}

export interface EligibilityRule {
  id: string
  label: string
  enabled: boolean
  isCustom: boolean
}

export interface SubmissionRequirement {
  id: string
  label: string
  enabled: boolean
  isCustom: boolean
}

export interface JudgingCriterion {
  id: string
  name: string
  description: string
  maxScore: number
  /** Whole-number percent. */
  weight: number
}

/** Each deadline is an ISO `yyyy-MM-dd` date string or `null` when not set. */
export interface EventDeadlines {
  applications: string | null
  submissions: string | null
  judging: string | null
  results: string | null
}

export interface DeveloperDocs {
  enabled: boolean
  docUrl: string
  credentialInstructions: string
}

export interface HackathonEvent {
  id: string
  slug: string
  name: string
  description: string
  startDate: string | null
  endDate: string | null
  format: EventFormat
  deadlines: EventDeadlines
  tracks: Track[]
  logoDataUrl: string | null
  brandColor: string
  questions: ApplicationQuestion[]
  eligibility: EligibilityRule[]
  manualReview: boolean
  allowTeams: boolean
  minTeamSize: number
  maxTeamSize: number
  participantInvitations: boolean
  identityVerification: boolean
  developerDocs: DeveloperDocs
  requirements: SubmissionRequirement[]
  criteria: JudgingCriterion[]
  judgeIds: string[]
  visitedSteps: SetupStepId[]
  lastStep: SetupStepId
  publishedAt: string | null
  /** ISO timestamp when scores were released, or null. */
  scoresReleasedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface SetupStepDefinition {
  id: SetupStepId
  label: string
  title: string
  path: string
}

export const SETUP_STEPS: SetupStepDefinition[] = [
  { id: "details", label: "Event details", title: "Event details", path: "details" },
  { id: "participation", label: "Participation", title: "Participation", path: "participation" },
  { id: "modules", label: "Optional modules", title: "Optional modules", path: "modules" },
  {
    id: "submissions",
    label: "Submissions & judging",
    title: "Submissions & judging",
    path: "submissions",
  },
  { id: "review", label: "Review & publish", title: "Review & publish", path: "review" },
]
