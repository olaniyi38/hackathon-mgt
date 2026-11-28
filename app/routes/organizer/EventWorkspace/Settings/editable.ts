import type { HackathonEvent } from "~/features/events/types"
import { getDeadlineInstant, parseIsoDate } from "~/features/events/deadlines"

/** Fields an organizer may change after publishing; everything else is locked. */
export const EDITABLE_AFTER_PUBLISH = [
  "name",
  "description",
  "startDate",
  "endDate",
  "deadlines",
  "judgeIds",
] as const

export type EditableField = (typeof EDITABLE_AFTER_PUBLISH)[number]

/**
 * Tells whether a deadline date has already passed (deadlines close at 17:00 UTC).
 * @param isoDate - Deadline date, or null when unset.
 * @param now - Current moment.
 * @return True when the deadline instant is in the past.
 */
export function hasDeadlinePassed(isoDate: string | null, now: Date): boolean {
  return isoDate !== null && getDeadlineInstant(isoDate).getTime() <= now.getTime()
}

/**
 * Tells whether the event has already started, which locks its start date.
 * @param event - Event to check.
 * @param now - Current moment.
 * @return True when the start date is today or earlier.
 */
export function hasEventStarted(event: Pick<HackathonEvent, "startDate">, now: Date): boolean {
  return event.startDate !== null && parseIsoDate(event.startDate).getTime() <= now.getTime()
}
