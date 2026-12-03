import { getSubmissionResult, rankResults } from "~/features/judging/scoring"
import type {
  ParticipantOutcome,
  ParticipantResultPublication,
} from "~/features/participant/workspace"
import { getSubmissionStatus } from "~/features/submissions/status"

import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"

const FINALIST_LIMIT = 3

type Event = StoreState["events"][number]

/**
 * Returns a stable result snapshot without numeric scores or judge identities.
 * @param state - Workspace data at publish time.
 * @param event - Event with released staff scores.
 * @param showFeedback - Whether to publish written comments.
 * @return Participant-facing outcomes by team.
 */
function buildPublication(
  state: StoreState,
  event: Event,
  showFeedback: boolean,
): ParticipantResultPublication {
  const assignments = state.assignments.filter(({ eventId }) => eventId === event.id)
  const ranked = rankResults(
    state.submissions
      .filter((project) => project.eventId === event.id && project.submittedAt)
      .map((project) => ({
        project,
        projectName: project.projectName,
        average: getSubmissionResult(project, assignments, state.scores, event.criteria).average,
      }))
      .filter(({ average }) => average !== null),
  )
  return {
    eventId: event.id,
    publishedAt: new Date().toISOString(),
    results: ranked.map(({ project }, index) => {
      const outcome: ParticipantOutcome =
        index === 0 ? "winner" : index < FINALIST_LIMIT ? "finalist" : "participant"
      const assigned = new Set(
        assignments.filter(({ submissionId }) => submissionId === project.id).map(({ id }) => id),
      )
      const feedback = showFeedback
        ? state.scores
            .filter(
              ({ assignmentId, status }) => status === "submitted" && assigned.has(assignmentId),
            )
            .map(({ participantFeedback }) => participantFeedback?.trim() ?? "")
            .filter(Boolean)
        : []
      return { teamId: project.teamId, projectName: project.projectName, outcome, feedback }
    }),
  }
}

/**
 * Gets publication metadata for the staff Results page.
 * @param eventId - Event identifier.
 * @return The publication time, if published.
 */
export function getParticipantPublication(eventId: string): Promise<string | null> {
  return simulateRequest(
    () =>
      readStore().participantResults.find((row) => row.eventId === eventId)?.publishedAt ?? null,
  )
}

/**
 * Publishes one immutable snapshot after scores are released.
 * @param eventId - Event identifier.
 * @param showFeedback - Whether to share judges' written feedback.
 * @return The publication time.
 */
export function publishParticipantResults(eventId: string, showFeedback: boolean): Promise<string> {
  return simulateRequest(() => {
    let publication: ParticipantResultPublication | undefined
    writeStore((state) => {
      const actor = state.members.find(({ id }) => id === state.currentUserId)
      if (actor?.role !== "admin" && actor?.role !== "organizer") {
        throw new Error("Only staff organizers can publish results.")
      }
      const event = state.events.find(({ id }) => id === eventId)
      if (!event?.scoresReleasedAt) {
        throw new Error("Release judge scores before publishing participant results.")
      }
      const existing = state.participantResults.find((row) => row.eventId === eventId)
      if (existing) {
        publication = existing
        return state
      }
      publication = buildPublication(state, event, showFeedback)
      if (publication.results.length === 0) {
        throw new Error("There are no scored projects to publish.")
      }
      return { ...state, participantResults: [...state.participantResults, publication] }
    })
    if (!publication) {
      throw new Error("Could not publish results.")
    }
    return publication.publishedAt
  })
}

/**
 * Loads only the signed-in approved participant's published outcome.
 * @param eventId - Event identifier.
 * @return Event name, publication date, and the participant's result.
 */
export function loadParticipantResult(eventId: string) {
  return simulateRequest(() => {
    const state = readStore()
    const event = state.events.find(({ id }) => id === eventId)
    const accountId = state.participantSessionAccountId
    const application = state.applications.find(
      (row) =>
        accountId &&
        row.participantAccountId === accountId &&
        row.eventId === eventId &&
        row.status === "approved",
    )
    if (!event?.publishedAt || !application) {
      throw new Error("Results are available to approved participants.")
    }
    const publication = state.participantResults.find((row) => row.eventId === eventId)
    const team = state.teams.find(
      (row) =>
        row.eventId === eventId &&
        row.members.some(
          (member) => member.applicationId === application.id && member.status === "joined",
        ),
    )
    const result = publication?.results.find(({ teamId }) => teamId === team?.id)
    const submission = state.submissions.find(
      (row) => row.eventId === eventId && row.teamId === team?.id,
    )
    const status = getSubmissionStatus(submission, event)
    return {
      eventName: event.name,
      publishedAt: publication?.publishedAt ?? null,
      outcome: result?.outcome ?? ("participant" as ParticipantOutcome),
      projectName:
        result?.projectName ??
        (status === "submitted" || status === "late" ? submission?.projectName : undefined),
      feedback: result?.feedback ?? [],
    }
  })
}
