import { createEmptyEvent } from "~/features/events/defaults"
import { slugify } from "~/features/events/slug"
import { canPublish, validateModules, ERROR_KEYS } from "~/features/events/setupValidation"
import type { HackathonEvent } from "~/features/events/types"

import { deleteEventCascade, removeAssignmentsWhere } from "../mockStore/cascade"
import { readStore, simulateRequest, writeStore } from "../mockStore/store"

export const EVENT_NOT_FOUND_MESSAGE = "Event not found"
export const PUBLISH_BLOCKED_MESSAGE = "Complete all required items to publish."

export type EventDraftPatch = Partial<Omit<HackathonEvent, "id" | "createdAt">>

/**
 * Finds an event in the store or throws.
 * @param events - Events to search.
 * @param id - Event id.
 * @return The matching event.
 */
function requireEvent(events: HackathonEvent[], id: string): HackathonEvent {
  const found = events.find((event) => event.id === id)

  if (!found) {
    throw new Error(EVENT_NOT_FOUND_MESSAGE)
  }

  return found
}

/**
 * Picks a slug that no other event uses, adding -2, -3 and so on on collision.
 * @param name - Event name to slugify.
 * @param events - Existing events.
 * @param eventId - Id of the event being published (ignored in the collision check).
 * @return A unique slug.
 */
function createUniqueSlug(name: string, events: HackathonEvent[], eventId: string): string {
  const baseSlug = slugify(name) || "event"
  const taken = new Set(events.filter((event) => event.id !== eventId).map((event) => event.slug))
  let candidate = baseSlug
  let suffix = 2

  while (taken.has(candidate)) {
    candidate = `${baseSlug}-${suffix}`
    suffix += 1
  }

  return candidate
}

/**
 * Lists events, newest update first.
 * @return Promise of the sorted events.
 */
export function listEvents(): Promise<HackathonEvent[]> {
  return simulateRequest(() =>
    [...readStore().events].sort((first, second) =>
      second.updatedAt.localeCompare(first.updatedAt),
    ),
  )
}

/**
 * Loads one event.
 * @param id - Event id.
 * @return Promise of the event; rejects with "Event not found".
 */
export function getEvent(id: string): Promise<HackathonEvent> {
  return simulateRequest(() => requireEvent(readStore().events, id))
}

/**
 * Creates an empty draft event with product defaults.
 * @return Promise of the new event.
 */
export function createDraftEvent(): Promise<HackathonEvent> {
  return simulateRequest(() => {
    const state = readStore()
    const created = createEmptyEvent(state.company.brandColor, new Date())
    writeStore((current) => ({ ...current, events: [created, ...current.events] }))
    return created
  })
}

/**
 * Merges a patch into a draft event.
 * @param id - Event id.
 * @param patch - Fields to change.
 * @return Promise of the updated event.
 */
export function updateEventDraft(id: string, patch: EventDraftPatch): Promise<HackathonEvent> {
  return simulateRequest(() => {
    requireEvent(readStore().events, id)
    const updatedAt = new Date().toISOString()
    let updated: HackathonEvent | null = null

    writeStore((current) => ({
      ...current,
      events: current.events.map((event) => {
        if (event.id !== id) {
          return event
        }

        updated = { ...event, ...patch, updatedAt }
        if (patch.developerDocs) {
          const error = validateModules(updated)[ERROR_KEYS.docUrl]
          if (error) {
            throw new Error(error)
          }
        }
        return updated
      }),
    }))

    return updated as unknown as HackathonEvent
  })
}

/**
 * Publishes an event once every checklist item is done.
 * @param id - Event id.
 * @return Promise of the published event; rejects when publishing is blocked.
 */
export function publishEvent(id: string): Promise<HackathonEvent> {
  return simulateRequest(() => {
    const state = readStore()
    const event = requireEvent(state.events, id)

    if (!canPublish(event)) {
      throw new Error(PUBLISH_BLOCKED_MESSAGE)
    }

    const now = new Date().toISOString()
    const published: HackathonEvent = {
      ...event,
      slug: createUniqueSlug(event.name, state.events, event.id),
      publishedAt: now,
      updatedAt: now,
    }

    writeStore((current) => ({
      ...current,
      events: current.events.map((candidate) => (candidate.id === id ? published : candidate)),
    }))

    return published
  })
}

export type PublishedEventPatch = Partial<
  Pick<
    HackathonEvent,
    | "name"
    | "description"
    | "startDate"
    | "endDate"
    | "deadlines"
    | "judgeIds"
    | "participantInvitations"
    | "developerDocs"
  >
>

/**
 * Updates the fields that stay editable after publishing.
 * Removing a judge also removes their assignments and scores.
 * @param id - Event id.
 * @param patch - Fields to change.
 * @return Promise of the updated event.
 */
export function updatePublishedEvent(
  id: string,
  patch: PublishedEventPatch,
): Promise<HackathonEvent> {
  return simulateRequest(() => {
    requireEvent(readStore().events, id)
    const updatedAt = new Date().toISOString()
    let updated: HackathonEvent | null = null

    writeStore((current) => {
      const events = current.events.map((event) => {
        if (event.id !== id) {
          return event
        }

        updated = { ...event, ...patch, updatedAt }
        return updated
      })
      const next = { ...current, events }

      if (!patch.judgeIds) {
        return next
      }

      const keptJudges = patch.judgeIds
      return removeAssignmentsWhere(
        next,
        (assignment) => assignment.eventId === id && !keptJudges.includes(assignment.judgeId),
      )
    })

    return updated as unknown as HackathonEvent
  })
}

/**
 * Deletes an event with all its applications, teams, submissions and scores.
 * @param id - Event id.
 * @return Promise that resolves when deleted.
 */
export function deleteEvent(id: string): Promise<void> {
  return simulateRequest(() => {
    requireEvent(readStore().events, id)
    writeStore((current) => deleteEventCascade(current, id))
  })
}
