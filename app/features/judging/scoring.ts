import type { HackathonEvent, JudgingCriterion } from "~/features/events/types"
import type { Submission } from "~/features/submissions/types"

import type { JudgeAssignment, Score } from "./types"

const ONE_DECIMAL = 10

export interface SubmissionResult {
  average: number | null
  scoredCount: number
  assignedCount: number
}

export interface RankableRow {
  projectName: string
  average: number | null
}

/**
 * Computes a weighted score out of 100.
 * @param criteria - Event criteria with max score and weight.
 * @param criterionScores - A judge's scores by criterion id.
 * @return Σ(score ÷ max × weight) to one decimal, or `null` when any criterion is unscored.
 */
export function getWeightedScore(
  criteria: Pick<JudgingCriterion, "id" | "maxScore" | "weight">[],
  criterionScores: Record<string, number>,
): number | null {
  let total = 0

  for (const criterion of criteria) {
    const score = criterionScores[criterion.id]

    if (score === undefined || score === null) {
      return null
    }

    total += (score / criterion.maxScore) * criterion.weight
  }

  return Math.round(total * ONE_DECIMAL) / ONE_DECIMAL
}

/**
 * Summarises judging for one submission.
 * @param submission - Submission to summarise.
 * @param assignments - All assignments.
 * @param scores - All scores.
 * @param criteria - Event criteria.
 * @return Mean of submitted weighted scores plus scored and assigned counts.
 */
export function getSubmissionResult(
  submission: Pick<Submission, "id">,
  assignments: JudgeAssignment[],
  scores: Score[],
  criteria: Pick<JudgingCriterion, "id" | "maxScore" | "weight">[],
): SubmissionResult {
  const own = assignments.filter((assignment) => assignment.submissionId === submission.id)
  const weighted: number[] = []

  for (const assignment of own) {
    const score = scores.find(
      (candidate) => candidate.assignmentId === assignment.id && candidate.status === "submitted",
    )
    const value = score ? getWeightedScore(criteria, score.criterionScores) : null

    if (value !== null) {
      weighted.push(value)
    }
  }

  const sum = weighted.reduce((accumulator, value) => accumulator + value, 0)
  const average =
    weighted.length > 0 ? Math.round((sum / weighted.length) * ONE_DECIMAL) / ONE_DECIMAL : null
  return { average, scoredCount: weighted.length, assignedCount: own.length }
}

/**
 * Explains why scores cannot be released.
 * @param event - Event being released.
 * @param submissions - Judgeable (Submitted or Late) submissions of the event.
 * @param assignments - Event assignments.
 * @param scores - Event scores.
 * @return `null` when release is allowed, otherwise the blocking reason.
 */
export function getReleaseBlockReason(
  event: Pick<HackathonEvent, "scoresReleasedAt">,
  submissions: Pick<Submission, "id">[],
  assignments: JudgeAssignment[],
  scores: Score[],
): string | null {
  if (event.scoresReleasedAt) {
    return "Scores already released."
  }

  if (submissions.length === 0) {
    return "No submissions to release yet."
  }

  const unassigned = submissions.filter(
    (submission) => !assignments.some((assignment) => assignment.submissionId === submission.id),
  ).length

  if (unassigned > 0) {
    return `${unassigned} submission(s) have no judges assigned.`
  }

  const submissionIds = new Set(submissions.map((submission) => submission.id))
  const relevant = assignments.filter((assignment) => submissionIds.has(assignment.submissionId))
  const outstanding = relevant.filter(
    (assignment) =>
      !scores.some((score) => score.assignmentId === assignment.id && score.status === "submitted"),
  ).length

  if (outstanding > 0) {
    return `${outstanding} judge score(s) still outstanding.`
  }

  return null
}

/**
 * Sorts result rows best first.
 * @param rows - Rows with an average and project name.
 * @return A new array: by average descending (nulls last), then by project name.
 */
export function rankResults<Row extends RankableRow>(rows: Row[]): Row[] {
  return [...rows].sort((first, second) => {
    if (first.average === null && second.average === null) {
      return first.projectName.localeCompare(second.projectName)
    }

    if (first.average === null) {
      return 1
    }

    if (second.average === null) {
      return -1
    }

    if (second.average !== first.average) {
      return second.average - first.average
    }

    return first.projectName.localeCompare(second.projectName)
  })
}
