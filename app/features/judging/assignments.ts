import { getEventDeadlineInstant } from "~/features/events/phase"
import type { HackathonEvent, JudgingCriterion } from "~/features/events/types"

import type { Score } from "./types"

export type AssignmentStatus = "not_started" | "in_progress" | "scored"

export const ASSIGNMENT_STATUS_LABELS: Record<AssignmentStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  scored: "Scored",
}

export const MISSING_SCORE_MESSAGE = "Score this criterion."

const ACTION_LABEL_CLOSED = "View scores"
const ACTION_LABELS: Record<AssignmentStatus, string> = {
  not_started: "Start scoring",
  in_progress: "Continue scoring",
  scored: "Review / edit scores",
}

export interface JudgeProgress {
  scored: number
  total: number
}

/**
 * Derives a judge's status for one assignment from their score.
 * @param score - The judge's score for the assignment, if any.
 * @return not_started without a score, in_progress for a draft, scored once submitted.
 */
export function getAssignmentStatus(
  score: Pick<Score, "status"> | null | undefined,
): AssignmentStatus {
  if (!score) {
    return "not_started"
  }

  return score.status === "submitted" ? "scored" : "in_progress"
}

/**
 * Picks the label of the assignment's action button.
 * @param status - Assignment status.
 * @param isClosed - Whether judging has closed.
 * @return The button label.
 */
export function getAssignmentActionLabel(status: AssignmentStatus, isClosed: boolean): string {
  return isClosed ? ACTION_LABEL_CLOSED : ACTION_LABELS[status]
}

/**
 * Tells whether judges can no longer change scores.
 * @param event - Event with a judging deadline and release timestamp.
 * @param now - Current moment.
 * @return True after the judging deadline instant, or once scores are released.
 */
export function isJudgingClosed(
  event: Pick<HackathonEvent, "deadlines" | "scoresReleasedAt">,
  now: Date,
): boolean {
  if (event.scoresReleasedAt) {
    return true
  }

  const deadline = getEventDeadlineInstant(event, "judging")
  return deadline !== null && now.getTime() > deadline.getTime()
}

/**
 * Validates a judge's input against the event's criteria.
 * @param criteria - Event criteria.
 * @param criterionScores - Entered scores by criterion id.
 * @return Error messages by criterion id; empty when valid.
 */
export function validateScoreInput(
  criteria: Pick<JudgingCriterion, "id" | "maxScore">[],
  criterionScores: Record<string, number>,
): Record<string, string> {
  const errors: Record<string, string> = {}

  for (const criterion of criteria) {
    const value = criterionScores[criterion.id]

    if (value === undefined || value === null || Number.isNaN(value)) {
      errors[criterion.id] = MISSING_SCORE_MESSAGE
      continue
    }

    const isWholeNumber = Number.isInteger(value)

    if (!isWholeNumber || value < 0 || value > criterion.maxScore) {
      errors[criterion.id] = `Enter a whole number from 0 to ${criterion.maxScore}.`
    }
  }

  return errors
}

/**
 * Counts submitted scores among a judge's assignments.
 * @param scores - One entry per assignment: the judge's score or null.
 * @return Scored and total counts.
 */
export function getJudgeProgress(scores: (Pick<Score, "status"> | null)[]): JudgeProgress {
  const scored = scores.filter((score) => getAssignmentStatus(score) === "scored").length
  return { scored, total: scores.length }
}
