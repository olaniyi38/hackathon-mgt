import { getReleaseBlockReason } from "~/features/judging/scoring"
import type { JudgeAssignment, Score } from "~/features/judging/types"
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
