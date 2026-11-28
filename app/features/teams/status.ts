import { getEventDeadlineInstant } from "~/features/events/phase"
import type { HackathonEvent } from "~/features/events/types"
import { getRequirementResults, getSubmissionStatus } from "~/features/submissions/status"
import type { Submission } from "~/features/submissions/types"

import type { Team, TeamStatus } from "./types"

export const TEAM_STATUS_LABELS: Record<TeamStatus, string> = {
  complete: "Complete",
  incomplete: "Incomplete",
  needs_attention: "Needs attention",
}

type TeamEvent = Pick<HackathonEvent, "minTeamSize" | "deadlines" | "requirements">

/**
 * Counts members who have joined (pending invitations do not count).
 * @param team - Team to count.
 * @return Number of joined members.
 */
export function getJoinedCount(team: Pick<Team, "members">): number {
  return team.members.filter((member) => member.status === "joined").length
}

/**
 * Counts required items a submission is missing.
 * @param submission - Submission, or undefined when none exists.
 * @param event - Event with requirements.
 * @return Number of unmet requirements.
 */
function countMissingRequirements(
  submission: Submission | undefined,
  event: Pick<HackathonEvent, "requirements">,
): number {
  return getRequirementResults(submission, event).filter((result) => !result.met).length
}

/**
 * Explains why a team needs attention.
 * @param team - Team to check.
 * @param event - Event rules.
 * @param submission - The team's submission, if any.
 * @param now - Current moment.
 * @return A reason sentence, or `null` when nothing needs attention.
 */
export function getTeamAttentionReason(
  team: Pick<Team, "members">,
  event: TeamEvent,
  submission: Submission | undefined,
  now: Date,
): string | null {
  const joined = getJoinedCount(team)

  if (joined < event.minTeamSize) {
    const noun = joined === 1 ? "member" : "members"
    return `Team has ${joined} ${noun}; the event minimum is ${event.minTeamSize}.`
  }

  if (submission && getSubmissionStatus(submission, event) === "late") {
    return "Submission was late."
  }

  const deadline = getEventDeadlineInstant(event, "submissions")
  const deadlinePassed = deadline !== null && now.getTime() > deadline.getTime()
  const missing = countMissingRequirements(submission, event)

  if (deadlinePassed && missing > 0) {
    const noun = missing === 1 ? "item" : "items"
    return `Submission is missing ${missing} required ${noun}.`
  }

  return null
}

/**
 * Derives a team's status.
 * @param team - Team to check.
 * @param event - Event rules.
 * @param submission - The team's submission, if any.
 * @param now - Current moment.
 * @return incomplete when below the minimum, needs_attention for late or incomplete
 *   submissions after the deadline, otherwise complete.
 */
export function getTeamStatus(
  team: Pick<Team, "members">,
  event: TeamEvent,
  submission: Submission | undefined,
  now: Date,
): TeamStatus {
  if (getJoinedCount(team) < event.minTeamSize) {
    return "incomplete"
  }

  const reason = getTeamAttentionReason(team, event, submission, now)
  return reason ? "needs_attention" : "complete"
}
