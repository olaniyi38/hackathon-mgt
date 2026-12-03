export type ScoreStatus = "draft" | "submitted"

export interface JudgeAssignment {
  id: string
  eventId: string
  submissionId: string
  judgeId: string
}

export interface Score {
  id: string
  assignmentId: string
  /** Keyed by criterion id. */
  criterionScores: Record<string, number>
  comment: string
  participantFeedback?: string
  status: ScoreStatus
  updatedAt: string
}
