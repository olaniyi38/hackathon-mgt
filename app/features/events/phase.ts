import { getDeadlineInstant } from "./deadlines"
import type { HackathonEvent } from "./types"

export type EventPhase =
  | "draft"
  | "applications_open"
  | "submissions_open"
  | "judging"
  | "results_pending"
  | "results_announced"

export const EVENT_PHASE_LABELS: Record<EventPhase, string> = {
  draft: "Draft",
  applications_open: "Applications open",
  submissions_open: "Submissions open",
  judging: "Judging",
  results_pending: "Results pending",
  results_announced: "Results announced",
}

export type DeadlineKey = keyof HackathonEvent["deadlines"]

export interface TimelineMilestone {
  key: DeadlineKey
  label: string
  phase: EventPhase
}

/** Milestone shown after each deadline; `phase` is the phase that ends at that deadline. */
export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  { key: "applications", label: "Applications close", phase: "applications_open" },
  { key: "submissions", label: "Submissions due", phase: "submissions_open" },
  { key: "judging", label: "Judging ends", phase: "judging" },
  { key: "results", label: "Results announced", phase: "results_pending" },
]

type PhaseEvent = Pick<HackathonEvent, "publishedAt" | "deadlines" | "scoresReleasedAt">

/**
 * Reads a deadline as an instant.
 * @param event - Event with deadlines.
 * @param key - Which deadline.
 * @return The closing instant, or `null` when the deadline is not set.
 */
export function getEventDeadlineInstant(
  event: Pick<HackathonEvent, "deadlines">,
  key: DeadlineKey,
): Date | null {
  const value = event.deadlines[key]
  return value ? getDeadlineInstant(value) : null
}

/**
 * Derives the one phase that drives the badge and the "Current stage" card.
 * @param event - Event to inspect.
 * @param now - Current moment.
 * @return The event phase.
 */
export function getEventPhase(event: PhaseEvent, now: Date): EventPhase {
  if (!event.publishedAt) {
    return "draft"
  }

  const phases: [DeadlineKey, EventPhase][] = [
    ["applications", "applications_open"],
    ["submissions", "submissions_open"],
    ["judging", "judging"],
  ]

  for (const [key, phase] of phases) {
    const instant = getEventDeadlineInstant(event, key)

    if (!instant || now.getTime() <= instant.getTime()) {
      return phase
    }
  }

  return event.scoresReleasedAt ? "results_announced" : "results_pending"
}

export interface CurrentMilestone {
  label: string
  closesAt: string | null
}

/**
 * Describes the "Current stage" card content.
 * @param event - Event to inspect.
 * @param now - Current moment.
 * @return The stage label and the ISO date of the deadline that closes it, if any.
 */
export function getCurrentMilestone(event: PhaseEvent, now: Date): CurrentMilestone {
  const phase = getEventPhase(event, now)
  const closingDeadline: Partial<Record<EventPhase, DeadlineKey>> = {
    applications_open: "applications",
    submissions_open: "submissions",
    judging: "judging",
    results_pending: "results",
  }
  const key = closingDeadline[phase]
  return { label: EVENT_PHASE_LABELS[phase], closesAt: key ? event.deadlines[key] : null }
}
