import { differenceInCalendarDays } from "date-fns"

import type { Application } from "~/features/applications/types"
import type { Submission } from "~/features/submissions/types"
import { getTeamStatus } from "~/features/teams/status"
import type { Team } from "~/features/teams/types"

import { getDeadlineInstant, parseIsoDate } from "./deadlines"
import type { DeadlineKey } from "./phase"
import type { HackathonEvent } from "./types"

export const ATTENTION_DEADLINE_WINDOW_DAYS = 7

export interface AttentionItem {
  id: string
  text: string
  actionLabel: string
  to: string
}

interface DeadlineAttention {
  key: DeadlineKey
  label: string
  actionLabel: string
  to: string
}

const DEADLINE_ATTENTION: DeadlineAttention[] = [
  { key: "applications", label: "Applications", actionLabel: "View applicants", to: "applicants" },
  { key: "submissions", label: "Submission", actionLabel: "View submissions", to: "submissions" },
  { key: "judging", label: "Judging", actionLabel: "View judging", to: "judging" },
]

/**
 * Words the distance to a deadline.
 * @param days - Whole days left.
 * @return "today", "in 1 day" or "in N days".
 */
function describeDaysLeft(days: number): string {
  if (days <= 0) {
    return "today"
  }

  return days === 1 ? "in 1 day" : `in ${days} days`
}

/**
 * Finds the next future deadline within the attention window.
 * @param event - Event to inspect.
 * @param now - Current moment.
 * @return An attention item, or `null` when none is near.
 */
function getDeadlineItem(event: HackathonEvent, now: Date): AttentionItem | null {
  for (const entry of DEADLINE_ATTENTION) {
    const date = event.deadlines[entry.key]

    if (!date || getDeadlineInstant(date).getTime() < now.getTime()) {
      continue
    }

    const days = differenceInCalendarDays(parseIsoDate(date), now)

    if (days > ATTENTION_DEADLINE_WINDOW_DAYS) {
      return null
    }

    return {
      id: `deadline-${entry.key}`,
      text: `${entry.label} deadline ${describeDaysLeft(days)}`,
      actionLabel: entry.actionLabel,
      to: entry.to,
    }
  }

  return null
}

/**
 * Builds the ordered "Needs your attention" list for an event.
 * @param event - Event to inspect.
 * @param applications - Event applications.
 * @param teams - Event teams.
 * @param submissions - Event submissions.
 * @param now - Current moment.
 * @return Items in order: pending applications, next deadline, incomplete teams.
 */
export function getAttentionItems(
  event: HackathonEvent,
  applications: Application[],
  teams: Team[],
  submissions: Submission[],
  now: Date,
): AttentionItem[] {
  const items: AttentionItem[] = []
  const pending = applications.filter((application) => application.status === "pending").length

  if (pending > 0) {
    const noun = pending === 1 ? "application" : "applications"
    items.push({
      id: "pending-applications",
      text: `${pending} ${noun} waiting for review`,
      actionLabel: "Review now",
      to: "applicants?status=pending",
    })
  }

  const deadlineItem = getDeadlineItem(event, now)

  if (deadlineItem) {
    items.push(deadlineItem)
  }

  const incomplete = teams.filter((team) => {
    const submission = submissions.find((candidate) => candidate.teamId === team.id)
    return getTeamStatus(team, event, submission, now) === "incomplete"
  }).length

  if (incomplete > 0) {
    const text =
      incomplete === 1 ? "1 team has missing members" : `${incomplete} teams have missing members`
    items.push({
      id: "incomplete-teams",
      text,
      actionLabel: "View teams",
      to: "teams?status=incomplete",
    })
  }

  return items
}
