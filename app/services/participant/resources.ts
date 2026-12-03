import { isHttpsUrl } from "~/features/events/setupValidation"
import { readStore, simulateRequest } from "../mockStore/store"
import { requireParticipantAccount } from "./account"

/**
 * Loads optional documentation and demo API instructions for approved participants.
 * @param eventId - Event identifier.
 * @return Enabled developer resources or null when disabled.
 */
export function loadParticipantResources(eventId: string) {
  return simulateRequest(() => {
    const state = readStore()
    const account = requireParticipantAccount(state)
    const event = state.events.find(({ id }) => id === eventId)
    const approved = state.applications.some(
      (row) =>
        row.eventId === eventId &&
        row.participantAccountId === account.id &&
        row.status === "approved",
    )
    if (!event?.publishedAt || !approved) {
      throw new Error("Developer resources are available to approved participants.")
    }
    if (!event.developerDocs.enabled) {
      return null
    }
    const url = event.developerDocs.docUrl.trim()
    return {
      eventName: event.name,
      documentationUrl: isHttpsUrl(url) ? url : "",
      instructions: event.developerDocs.credentialInstructions.trim(),
    }
  })
}
