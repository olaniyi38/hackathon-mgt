import type { EventStatus, HackathonEvent } from "./types"

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  draft: "Draft",
  published: "Published",
  ongoing: "Ongoing",
  completed: "Completed",
}

const DAY_PART_LENGTH = 10

/**
 * Reduces a Date to its local `yyyy-MM-dd` day string so comparisons ignore the time of day.
 * @param date - Moment to reduce.
 * @return Local calendar day as an ISO date string.
 */
function toDayString(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`.slice(0, DAY_PART_LENGTH)
}

/**
 * Derives the lifecycle status of an event.
 * @param event - Event to inspect.
 * @param now - Current moment.
 * @return `draft` until published, then `published`, `ongoing` (end day included) or `completed`.
 */
export function getEventStatus(
  event: Pick<HackathonEvent, "publishedAt" | "startDate" | "endDate">,
  now: Date,
): EventStatus {
  if (!event.publishedAt) {
    return "draft"
  }

  const today = toDayString(now)

  if (event.startDate && today < event.startDate) {
    return "published"
  }

  if (event.endDate && today > event.endDate) {
    return "completed"
  }

  return "ongoing"
}

export type EventStatusTone = "neutral" | "success" | "info" | "warning"

export const EVENT_STATUS_TONES: Record<EventStatus, EventStatusTone> = {
  draft: "neutral",
  published: "success",
  ongoing: "info",
  completed: "neutral",
}
