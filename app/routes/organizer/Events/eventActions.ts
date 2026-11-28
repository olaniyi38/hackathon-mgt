import type { EventStatus, HackathonEvent } from "~/features/events/types"

export type StatusFilter = "all" | EventStatus

export const STATUS_FILTER_ALL: StatusFilter = "all"
export const EVENTS_PAGE_SIZE = 10

export interface EventAction {
  label: string
  to: string
}

export interface EventWithStatus {
  event: HackathonEvent
  status: EventStatus
}

/**
 * Chooses the row action for an event.
 * @param event - The event.
 * @param status - Its derived status.
 * @return Label and destination of the action link.
 */
export function getEventAction(event: HackathonEvent, status: EventStatus): EventAction {
  if (status === "draft") {
    return { label: "Continue setup", to: `/events/${event.id}/setup/${event.lastStep}` }
  }

  if (status === "completed") {
    return { label: "View event", to: `/events/${event.id}` }
  }

  return { label: "Manage", to: `/events/${event.id}` }
}

/**
 * Filters events by name and status.
 * @param events - Events paired with their derived status.
 * @param search - Case-insensitive text matched against the name.
 * @param status - Status to keep, or "all".
 * @return The matching entries in their original order.
 */
export function filterEvents(
  events: EventWithStatus[],
  search: string,
  status: StatusFilter,
): EventWithStatus[] {
  const needle = search.trim().toLowerCase()

  return events.filter((entry) => {
    const matchesName = !needle || entry.event.name.toLowerCase().includes(needle)
    const matchesStatus = status === STATUS_FILTER_ALL || entry.status === status
    return matchesName && matchesStatus
  })
}
