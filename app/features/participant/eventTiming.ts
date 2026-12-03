import { format } from "date-fns"
import { getDeadlineInstant } from "~/features/events/deadlines"
import type { HackathonEvent } from "~/features/events/types"
import type { ParticipantEventPhase } from "./types"

const DATE_PATTERN = "yyyy-MM-dd"

/**
 * Derives the event phase from the event's calendar dates.
 * @param event - The current event.
 * @param now - The current time.
 * @return The phase shown to participants.
 */
export function getParticipantEventPhase(event: HackathonEvent, now: Date): ParticipantEventPhase {
  const today = format(now, DATE_PATTERN)
  if (event.endDate && today > event.endDate) {
    return "ended"
  }
  if (event.startDate && today >= event.startDate) {
    return "live"
  }
  return "upcoming"
}

/**
 * Checks whether the event currently accepts participant applications.
 * @param event - The current event.
 * @param now - The current time.
 * @return Whether a published event is still accepting applications.
 */
export function isParticipantApplicationOpen(event: HackathonEvent, now: Date): boolean {
  const deadline = event.deadlines.applications
  const phase = getParticipantEventPhase(event, now)
  return (
    Boolean(event.publishedAt) &&
    phase !== "ended" &&
    (!deadline || now < getDeadlineInstant(deadline))
  )
}
