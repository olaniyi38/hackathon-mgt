import type { Application } from "~/features/applications/types"

import { removeApplicantFromTeams } from "../mockStore/cascade"
import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"
import { blockParticipantInvitesForApplication } from "../participant/invitationBlocks"
import { activateAcceptedTeamInvite } from "../participant/teams"

export const NO_APPLICATIONS_MESSAGE = "Select at least one application."
const UNKNOWN_ACTOR = "Organizer"

export interface DecideApplicationsInput {
  ids: string[]
  decision: "approved" | "rejected"
  reason: string | null
}

/**
 * Lists an event's applications, newest first.
 * @param eventId - Event id.
 * @return Promise of the applications.
 */
export function listApplications(eventId: string): Promise<Application[]> {
  return simulateRequest(() =>
    readStore()
      .applications.filter((application) => application.eventId === eventId)
      .sort((first, second) => second.appliedAt.localeCompare(first.appliedAt)),
  )
}

/**
 * Finds the name of the signed-in user.
 * @param state - Current state.
 * @return The user's name.
 */
function getActorName(state: StoreState): string {
  return state.members.find((member) => member.id === state.currentUserId)?.name ?? UNKNOWN_ACTOR
}

/**
 * Approves or rejects applications and records the decision in each history.
 * Rejecting an applicant removes them from their team.
 * @param input - Application ids, the decision and an optional reason.
 * @return Promise of the updated applications.
 */
export function decideApplications(input: DecideApplicationsInput): Promise<Application[]> {
  return simulateRequest(() => {
    if (input.ids.length === 0) {
      throw new Error(NO_APPLICATIONS_MESSAGE)
    }

    const ids = new Set(input.ids)
    const reason = input.reason?.trim() ? input.reason.trim() : null
    const at = new Date().toISOString()

    const next = writeStore((state) => {
      const selectedWithdrawn = state.applications.some(
        (application) => ids.has(application.id) && application.status === "withdrawn",
      )
      if (selectedWithdrawn) {
        throw new Error("A withdrawn application cannot be approved or rejected.")
      }
      const actorName = getActorName(state)
      let updated: StoreState = {
        ...state,
        applications: state.applications.map((application) => {
          if (!ids.has(application.id)) {
            return application
          }

          const entry = {
            id: `${application.id}-h${application.history.length + 1}-${at}`,
            action: input.decision,
            at,
            actorName,
            reason: input.decision === "rejected" ? reason : null,
          }
          return {
            ...application,
            status: input.decision,
            history: [...application.history, entry],
          }
        }),
      }

      if (input.decision === "approved") {
        for (const id of ids) {
          updated = activateAcceptedTeamInvite(updated, id)
        }
      }

      if (input.decision === "rejected") {
        for (const id of ids) {
          const application = updated.applications.find((row) => row.id === id)
          if (application) {
            updated = blockParticipantInvitesForApplication(updated, application, "rejected", at)
          }
          updated = removeApplicantFromTeams(updated, id)
        }
      }

      return updated
    })

    return next.applications.filter((application) => ids.has(application.id))
  })
}
