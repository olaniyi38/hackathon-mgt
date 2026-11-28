export type SubmissionStatus = "not_started" | "draft" | "submitted" | "late"

export interface SubmissionLinks {
  demo: string | null
  repository: string | null
  video: string | null
  extraFile: string | null
}

export interface Submission {
  id: string
  eventId: string
  teamId: string
  projectName: string
  trackId: string | null
  description: string
  links: SubmissionLinks
  /** Keyed by custom requirement id. */
  customFields: Record<string, string>
  submittedAt: string | null
  updatedAt: string
}
