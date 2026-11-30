import type { HackathonEvent } from "~/features/events/types"
import { getEventStatus } from "~/features/events/status"
import {
  buildOrganizerDashboard,
  type OrganizerDashboard,
} from "~/features/events/organizerDashboard"
import type { Member, MemberRole } from "~/features/people/types"

import { readStore, simulateRequest } from "../mockStore/store"

const ORGANIZING_ROLES: MemberRole[] = ["admin", "organizer"]
const ATTENTION_LIMIT = 3
const RECENT_PEOPLE_LIMIT = 3
const RECENT_EVENTS_LIMIT = 4

export interface AttentionEntry {
  eventId: string
  eventName: string
  pendingCount: number
}

export interface DashboardSummary {
  totalEvents: number
  activeOrganizers: number
  judges: number
  pendingInvitations: number
  attention: AttentionEntry[]
  recentPeople: Member[]
  recentEvents: HackathonEvent[]
}

/**
 * Computes the dashboard figures from the store.
 * @return Promise of the summary.
 */
export function getDashboardSummary(): Promise<DashboardSummary> {
  return simulateRequest(() => {
    const { events, members, applications } = readStore()
    const now = new Date()

    const attention = events
      .filter((event) => {
        const status = getEventStatus(event, now)
        return status !== "draft" && status !== "completed"
      })
      .map((event) => ({
        eventId: event.id,
        eventName: event.name,
        pendingCount: applications.filter(
          (application) => application.eventId === event.id && application.status === "pending",
        ).length,
      }))
      .filter((entry) => entry.pendingCount > 0)
      .sort((first, second) => second.pendingCount - first.pendingCount)
      .slice(0, ATTENTION_LIMIT)

    const recentPeople = [...members]
      .sort((first, second) => second.invitedAt.localeCompare(first.invitedAt))
      .slice(0, RECENT_PEOPLE_LIMIT)

    const recentEvents = [...events]
      .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt))
      .slice(0, RECENT_EVENTS_LIMIT)

    return {
      totalEvents: events.length,
      activeOrganizers: members.filter(
        (member) => ORGANIZING_ROLES.includes(member.role) && member.status === "active",
      ).length,
      judges: members.filter((member) => member.role === "judge").length,
      pendingInvitations: members.filter((member) => member.status === "invited").length,
      attention,
      recentPeople,
      recentEvents,
    }
  })
}

/**
 * Computes the organizer dashboard from the store.
 * @return Promise of the organizer dashboard.
 */
export function getOrganizerDashboard(): Promise<OrganizerDashboard> {
  return simulateRequest(() => {
    const { events, applications, teams, submissions, assignments } = readStore()
    return buildOrganizerDashboard({
      events,
      applications,
      teams,
      submissions,
      assignments,
      now: new Date(),
    })
  })
}
