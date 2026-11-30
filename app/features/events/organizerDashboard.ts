import { differenceInCalendarDays } from "date-fns"

import type { Application } from "~/features/applications/types"
import type { JudgeAssignment } from "~/features/judging/types"
import { getSubmissionStatus } from "~/features/submissions/status"
import type { Submission } from "~/features/submissions/types"
import { getTeamStatus } from "~/features/teams/status"
import type { Team } from "~/features/teams/types"

import { ATTENTION_DEADLINE_WINDOW_DAYS } from "./attention"
import { getDeadlineInstant, parseIsoDate } from "./deadlines"
import { getEventStatus } from "./status"
import type { HackathonEvent } from "./types"

export const YOUR_EVENTS_LIMIT = 5
export const SUBMISSIONS_ATTENTION_WINDOW_DAYS = ATTENTION_DEADLINE_WINDOW_DAYS

const DUE_NONE = "None"
const DUE_TODAY = "Today"
const DUE_ONE_DAY = "1 day"
const LEFT_TODAY = "today"
const LEFT_ONE_DAY = "in 1 day"

const APPLICATIONS_ACTION = "Review applicants"
const TEAMS_ACTION = "View teams"
const SUBMISSIONS_ACTION = "View submissions"
const UNASSIGNED_ACTION = "Assign judges"

export type OrganizerAttentionKind = "applications" | "teams" | "submissions" | "unassigned"

export interface OrganizerAttentionItem {
  kind: OrganizerAttentionKind
  text: string
  actionLabel: string
  to: string
}

export interface OrganizerDashboardInput {
  events: HackathonEvent[]
  applications: Application[]
  teams: Team[]
  submissions: Submission[]
  assignments: JudgeAssignment[]
  now: Date
}

export interface OrganizerDashboard {
  stats: {
    events: number
    applicantsWaiting: number
    teamsIncomplete: number
    submissionsDueDays: number | null
  }
  attention: OrganizerAttentionItem[]
  yourEvents: HackathonEvent[]
}

interface EventCount {
  event: HackathonEvent
  count: number
}

/**
 * Words the distance to a deadline for the attention list.
 * @param days - Whole days left.
 * @return "today", "in 1 day" or "in N days".
 */
export function formatDaysLeft(days: number): string {
  if (days === 0) {
    return LEFT_TODAY
  }

  return days === 1 ? LEFT_ONE_DAY : `in ${days} days`
}

/**
 * Words the "Submissions due" stat value.
 * @param days - Whole days to the nearest deadline, or null when none is open.
 * @return "None", "Today", "1 day" or "N days".
 */
export function formatSubmissionsDue(days: number | null): string {
  if (days === null) {
    return DUE_NONE
  }

  if (days === 0) {
    return DUE_TODAY
  }

  return days === 1 ? DUE_ONE_DAY : `${days} days`
}

/**
 * Picks the event with the highest count; ties go to the earlier event in the list.
 * @param counts - Per-event counts, in event order.
 * @return The busiest event, or null when every count is 0.
 */
function findBusiest(counts: EventCount[]): HackathonEvent | null {
  let busiest: EventCount | null = null

  for (const entry of counts) {
    if (entry.count > 0 && (busiest === null || entry.count > busiest.count)) {
      busiest = entry
    }
  }

  return busiest ? busiest.event : null
}

/**
 * Sums per-event counts.
 * @param counts - Per-event counts.
 * @return Total count.
 */
function sumCounts(counts: EventCount[]): number {
  return counts.reduce((total, entry) => total + entry.count, 0)
}

/**
 * Finds the live event with the nearest future submissions deadline.
 * @param liveEvents - Events that are published or ongoing.
 * @param now - Current moment.
 * @return The event and its whole days left, or null when no deadline is open.
 */
function findNearestSubmissionsDeadline(
  liveEvents: HackathonEvent[],
  now: Date,
): { event: HackathonEvent; days: number } | null {
  let nearest: { event: HackathonEvent; instant: number; date: string } | null = null

  for (const event of liveEvents) {
    const date = event.deadlines.submissions

    if (!date) {
      continue
    }

    const instant = getDeadlineInstant(date).getTime()
    const isOpen = instant >= now.getTime()

    if (isOpen && (nearest === null || instant < nearest.instant)) {
      nearest = { event, instant, date }
    }
  }

  if (!nearest) {
    return null
  }

  const days = Math.max(0, differenceInCalendarDays(parseIsoDate(nearest.date), now))
  return { event: nearest.event, days }
}

/**
 * Orders open events for the "Your events" table: latest start first, undated last.
 * @param first - First event.
 * @param second - Second event.
 * @return Sort order.
 */
function compareYourEvents(first: HackathonEvent, second: HackathonEvent): number {
  if (first.startDate && second.startDate && first.startDate !== second.startDate) {
    return second.startDate.localeCompare(first.startDate)
  }

  if (first.startDate && !second.startDate) {
    return -1
  }

  if (!first.startDate && second.startDate) {
    return 1
  }

  return second.updatedAt.localeCompare(first.updatedAt)
}

/**
 * Builds the organizer dashboard: stats, aggregate attention rows and the events list.
 * @param input - Store slices and the current moment.
 * @return Stats, ordered attention items and the events to list.
 */
export function buildOrganizerDashboard(input: OrganizerDashboardInput): OrganizerDashboard {
  const { events, applications, teams, submissions, assignments, now } = input
  const openEvents = events.filter((event) => getEventStatus(event, now) !== "completed")
  const liveEvents = openEvents.filter((event) => getEventStatus(event, now) !== "draft")

  const pendingCounts = liveEvents.map((event) => ({
    event,
    count: applications.filter(
      (application) => application.eventId === event.id && application.status === "pending",
    ).length,
  }))

  const incompleteCounts = liveEvents.map((event) => {
    const eventSubmissions = submissions.filter((submission) => submission.eventId === event.id)
    const count = teams.filter((team) => {
      if (team.eventId !== event.id) {
        return false
      }

      const submission = eventSubmissions.find((candidate) => candidate.teamId === team.id)
      return getTeamStatus(team, event, submission, now) === "incomplete"
    }).length
    return { event, count }
  })

  const assignedIds = new Set(assignments.map((assignment) => assignment.submissionId))
  const unassignedCounts = liveEvents.map((event) => {
    const count = submissions.filter((submission) => {
      const status = getSubmissionStatus(submission, event)
      const isSent = status === "submitted" || status === "late"
      return submission.eventId === event.id && isSent && !assignedIds.has(submission.id)
    }).length
    return { event, count }
  })

  const applicantsWaiting = sumCounts(pendingCounts)
  const teamsIncomplete = sumCounts(incompleteCounts)
  const unassigned = sumCounts(unassignedCounts)
  const nearest = findNearestSubmissionsDeadline(liveEvents, now)
  const submissionsDueDays = nearest ? nearest.days : null

  const attention: OrganizerAttentionItem[] = []
  const busiestPending = findBusiest(pendingCounts)
  const busiestIncomplete = findBusiest(incompleteCounts)
  const busiestUnassigned = findBusiest(unassignedCounts)

  if (busiestPending) {
    const noun = applicantsWaiting === 1 ? "application" : "applications"
    attention.push({
      kind: "applications",
      text: `${applicantsWaiting} ${noun} waiting for review`,
      actionLabel: APPLICATIONS_ACTION,
      to: `/events/${busiestPending.id}/applicants?status=pending`,
    })
  }

  if (busiestIncomplete) {
    const text =
      teamsIncomplete === 1
        ? "1 team has missing members"
        : `${teamsIncomplete} teams have missing members`
    attention.push({
      kind: "teams",
      text,
      actionLabel: TEAMS_ACTION,
      to: `/events/${busiestIncomplete.id}/teams?status=incomplete`,
    })
  }

  const isDeadlineNear =
    submissionsDueDays !== null && submissionsDueDays <= SUBMISSIONS_ATTENTION_WINDOW_DAYS

  if (nearest && isDeadlineNear) {
    attention.push({
      kind: "submissions",
      text: `Submissions close ${formatDaysLeft(nearest.days)}`,
      actionLabel: SUBMISSIONS_ACTION,
      to: `/events/${nearest.event.id}/submissions`,
    })
  }

  if (busiestUnassigned) {
    const text =
      unassigned === 1
        ? "1 submission not yet assigned to judges"
        : `${unassigned} submissions not yet assigned to judges`
    attention.push({
      kind: "unassigned",
      text,
      actionLabel: UNASSIGNED_ACTION,
      to: `/events/${busiestUnassigned.id}/judging`,
    })
  }

  const yourEvents = [...openEvents].sort(compareYourEvents).slice(0, YOUR_EVENTS_LIMIT)

  return {
    stats: {
      events: openEvents.length,
      applicantsWaiting,
      teamsIncomplete,
      submissionsDueDays,
    },
    attention,
    yourEvents,
  }
}
