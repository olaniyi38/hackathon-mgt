import { getEventDeadlineInstant } from "~/features/events/phase"
import { isJudgingClosed, validateScoreInput } from "~/features/judging/assignments"
import { getReleaseBlockReason } from "~/features/judging/scoring"
import type { JudgeAssignment, Score, ScoreStatus } from "~/features/judging/types"
import { getSubmissionStatus } from "~/features/submissions/status"
import type { HackathonEvent } from "~/features/events/types"
import type { Submission } from "~/features/submissions/types"

import { removeAssignmentsWhere } from "../mockStore/cascade"
import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"
import { EVENT_NOT_FOUND_MESSAGE } from "../events"

/**
 * Lists an event's judge assignments.
 * @param eventId - Event id.
 * @return Promise of the assignments.
 */
export function listAssignments(eventId: string): Promise<JudgeAssignment[]> {
  return simulateRequest(() =>
    readStore().assignments.filter((assignment) => assignment.eventId === eventId),
  )
}

/**
 * Lists the scores of an event's assignments.
 * @param eventId - Event id.
 * @return Promise of the scores.
 */
export function listScores(eventId: string): Promise<Score[]> {
  return simulateRequest(() => {
    const { assignments, scores } = readStore()
    const ids = new Set(
      assignments.filter((assignment) => assignment.eventId === eventId).map((a) => a.id),
    )
    return scores.filter((score) => ids.has(score.assignmentId))
  })
}

/**
 * Finds an event or throws.
 * @param state - Current state.
 * @param eventId - Event id.
 * @return The event.
 */
function requireEvent(state: StoreState, eventId: string): HackathonEvent {
  const event = state.events.find((candidate) => candidate.id === eventId)

  if (!event) {
    throw new Error(EVENT_NOT_FOUND_MESSAGE)
  }

  return event
}

/**
 * Picks the submissions that judges score (Submitted or Late).
 * @param state - Current state.
 * @param event - The event.
 * @return Judgeable submissions.
 */
function getJudgeableSubmissions(state: StoreState, event: HackathonEvent): Submission[] {
  return state.submissions.filter((submission) => {
    if (submission.eventId !== event.id) {
      return false
    }

    const status = getSubmissionStatus(submission, event)
    return status === "submitted" || status === "late"
  })
}

/**
 * Replaces a submission's judges; scores of removed judges are deleted.
 * @param submissionId - Submission id.
 * @param judgeIds - Judges that should be assigned.
 * @return Promise of the submission's assignments.
 */
export function setSubmissionJudges(
  submissionId: string,
  judgeIds: string[],
): Promise<JudgeAssignment[]> {
  return simulateRequest(() => {
    const next = writeStore((state) => {
      const submission = state.submissions.find((candidate) => candidate.id === submissionId)

      if (!submission) {
        throw new Error("Submission not found")
      }

      const kept = removeAssignmentsWhere(
        state,
        (assignment) =>
          assignment.submissionId === submissionId && !judgeIds.includes(assignment.judgeId),
      )
      const existing = new Set(
        kept.assignments
          .filter((assignment) => assignment.submissionId === submissionId)
          .map((assignment) => assignment.judgeId),
      )
      const added = judgeIds
        .filter((judgeId) => !existing.has(judgeId))
        .map((judgeId) => ({
          id: `${submissionId}-assignment-${judgeId}`,
          eventId: submission.eventId,
          submissionId,
          judgeId,
        }))
      return { ...kept, assignments: [...kept.assignments, ...added] }
    })

    return next.assignments.filter((assignment) => assignment.submissionId === submissionId)
  })
}

/**
 * Assigns every event judge to each judgeable submission that has no judges yet.
 * @param eventId - Event id.
 * @return Promise of the number of submissions that received judges.
 */
export function assignAllJudgesToUnassigned(eventId: string): Promise<number> {
  return simulateRequest(() => {
    const state = readStore()
    const event = requireEvent(state, eventId)
    const unassigned = getJudgeableSubmissions(state, event).filter(
      (submission) =>
        !state.assignments.some((assignment) => assignment.submissionId === submission.id),
    )
    const added: JudgeAssignment[] = unassigned.flatMap((submission) =>
      event.judgeIds.map((judgeId) => ({
        id: `${submission.id}-assignment-${judgeId}`,
        eventId,
        submissionId: submission.id,
        judgeId,
      })),
    )
    const assignedCount = event.judgeIds.length > 0 ? unassigned.length : 0
    writeStore((current) => ({ ...current, assignments: [...current.assignments, ...added] }))
    return assignedCount
  })
}

/**
 * Releases an event's scores when the release gate allows it.
 * @param eventId - Event id.
 * @return Promise of the updated event; rejects with the block reason.
 */
export function releaseScores(eventId: string): Promise<HackathonEvent> {
  return simulateRequest(() => {
    const state = readStore()
    const event = requireEvent(state, eventId)
    const submissions = getJudgeableSubmissions(state, event)
    const reason = getReleaseBlockReason(event, submissions, state.assignments, state.scores)

    if (reason) {
      throw new Error(reason)
    }

    const released = { ...event, scoresReleasedAt: new Date().toISOString() }
    writeStore((current) => ({
      ...current,
      events: current.events.map((candidate) => (candidate.id === eventId ? released : candidate)),
    }))
    return released
  })
}

export const ASSIGNMENT_NOT_FOUND_MESSAGE = "Assignment not found"
export const JUDGING_CLOSED_MESSAGE = "Judging has closed."
export const SCORE_INVALID_MESSAGE = "Fix the highlighted scores before submitting."
const MAX_COMMENT_LENGTH = 1000

export interface MyAssignment {
  assignment: JudgeAssignment
  event: HackathonEvent
  submission: Submission
  teamName: string
  trackName: string
  score: Score | null
}

export interface SaveScoreInput {
  assignmentId: string
  criterionScores: Record<string, number>
  comment: string
  participantFeedback?: string
  status: ScoreStatus
}

/**
 * Builds the judge's view of one assignment, or null when its data is missing.
 * @param state - Current state.
 * @param assignment - The assignment.
 * @return The assignment with its event, submission, team, track and score.
 */
function buildMyAssignment(state: StoreState, assignment: JudgeAssignment): MyAssignment | null {
  const event = state.events.find((candidate) => candidate.id === assignment.eventId)
  const submission = state.submissions.find((candidate) => candidate.id === assignment.submissionId)

  if (!event || !submission || !event.publishedAt) {
    return null
  }

  const team = state.teams.find((candidate) => candidate.id === submission.teamId)
  const track = event.tracks.find((candidate) => candidate.id === submission.trackId)
  const score = state.scores.find((candidate) => candidate.assignmentId === assignment.id) ?? null
  return {
    assignment,
    event,
    submission,
    teamName: team?.name ?? "Unknown team",
    trackName: track?.name ?? "No track",
    score,
  }
}

/**
 * Orders rows by event judging deadline, then project name.
 * @param first - First row.
 * @param second - Second row.
 * @return Sort order.
 */
function compareMyAssignments(first: MyAssignment, second: MyAssignment): number {
  const firstDeadline = getEventDeadlineInstant(first.event, "judging")?.getTime() ?? Infinity
  const secondDeadline = getEventDeadlineInstant(second.event, "judging")?.getTime() ?? Infinity

  if (firstDeadline !== secondDeadline) {
    return firstDeadline - secondDeadline
  }

  if (first.event.id !== second.event.id) {
    return first.event.name.localeCompare(second.event.name)
  }

  return first.submission.projectName.localeCompare(second.submission.projectName)
}

/**
 * Lists a judge's assignments in published events with the judge's own score.
 * @param judgeId - Judge member id.
 * @return Promise of rows sorted by judging deadline, then project name.
 */
export function listMyAssignments(judgeId: string): Promise<MyAssignment[]> {
  return simulateRequest(() => {
    const state = readStore()
    return state.assignments
      .filter((assignment) => assignment.judgeId === judgeId)
      .map((assignment) => buildMyAssignment(state, assignment))
      .filter((row): row is MyAssignment => row !== null)
      .sort(compareMyAssignments)
  })
}

/**
 * Loads one of the judge's assignments.
 * @param assignmentId - Assignment id.
 * @param judgeId - Signed-in judge id.
 * @return Promise of the row; rejects when it belongs to another judge or is missing.
 */
export function getMyAssignment(assignmentId: string, judgeId: string): Promise<MyAssignment> {
  return simulateRequest(() => {
    const state = readStore()
    const assignment = state.assignments.find((candidate) => candidate.id === assignmentId)
    const row =
      assignment && assignment.judgeId === judgeId ? buildMyAssignment(state, assignment) : null

    if (!row) {
      throw new Error(ASSIGNMENT_NOT_FOUND_MESSAGE)
    }

    return row
  })
}

/**
 * Creates or updates the judge's score for an assignment.
 * @param input - Assignment id, scores, comment and draft/submitted status.
 * @return Promise of the saved score; rejects when judging is closed or a submission is invalid.
 */
export function saveScore(input: SaveScoreInput): Promise<Score> {
  return simulateRequest(() => {
    const state = readStore()
    const assignment = state.assignments.find((candidate) => candidate.id === input.assignmentId)
    const event = assignment
      ? state.events.find((candidate) => candidate.id === assignment.eventId)
      : undefined

    if (!assignment || !event) {
      throw new Error(ASSIGNMENT_NOT_FOUND_MESSAGE)
    }

    if (isJudgingClosed(event, new Date())) {
      throw new Error(JUDGING_CLOSED_MESSAGE)
    }

    const hasErrors =
      Object.keys(validateScoreInput(event.criteria, input.criterionScores)).length > 0

    if (input.status === "submitted" && hasErrors) {
      throw new Error(SCORE_INVALID_MESSAGE)
    }

    const existing = state.scores.find((candidate) => candidate.assignmentId === input.assignmentId)
    const saved: Score = {
      id: existing?.id ?? `${input.assignmentId}-score`,
      assignmentId: input.assignmentId,
      criterionScores: input.criterionScores,
      comment: input.comment.slice(0, MAX_COMMENT_LENGTH),
      participantFeedback: (input.participantFeedback ?? existing?.participantFeedback ?? "").slice(
        0,
        MAX_COMMENT_LENGTH,
      ),
      status: input.status,
      updatedAt: new Date().toISOString(),
    }
    writeStore((current) => ({
      ...current,
      scores: existing
        ? current.scores.map((candidate) => (candidate.id === existing.id ? saved : candidate))
        : [...current.scores, saved],
    }))
    return saved
  })
}
