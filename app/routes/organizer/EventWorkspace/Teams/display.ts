import type { StatusPillTone } from "~/components/StatusPill"
import type { SubmissionStatus } from "~/features/submissions/types"
import type { TeamStatus } from "~/features/teams/types"

export const TEAM_STATUS_TONES: Record<TeamStatus, StatusPillTone> = {
  complete: "success",
  incomplete: "neutral",
  needs_attention: "warning",
}

export const SUBMISSION_STATUS_TONES: Record<SubmissionStatus, StatusPillTone> = {
  submitted: "success",
  draft: "warning",
  late: "warning",
  not_started: "neutral",
}

export const TEAM_STATUS_FILTER_ALL = "all"

export type TeamStatusFilter = TeamStatus | typeof TEAM_STATUS_FILTER_ALL

const TEAM_STATUS_VALUES: TeamStatus[] = ["complete", "incomplete", "needs_attention"]

/**
 * Reads the status filter from a URL parameter.
 * @param value - Raw query value.
 * @return A valid team status, or "all" for anything else.
 */
export function parseTeamStatusFilter(value: string | null): TeamStatusFilter {
  const match = TEAM_STATUS_VALUES.find((status) => status === value)
  return match ?? TEAM_STATUS_FILTER_ALL
}
