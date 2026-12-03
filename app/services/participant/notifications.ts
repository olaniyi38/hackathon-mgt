import { INVITE_BLOCK_REASONS } from "~/features/participant/invitationStatus"
import { getDeadlineInstant } from "~/features/events/deadlines"
import { participantPaths } from "~/features/participant/routes"
import type { ParticipantNotification } from "~/features/participant/workspace"
import { requireParticipantAccount } from "./account"
import { isParticipantInviteRecipient } from "./inviteAccess"
import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"

const REMINDER_WINDOW_MS = 3 * 24 * 60 * 60 * 1000

type InboxEntry = Omit<ParticipantNotification, "read">

/**
 * Collects notifications from workspace events owned by or addressed to an account.
 * @param state - Current workspace.
 * @param now - Reference time for deadline reminders.
 * @return The newest participant notifications.
 */
function buildInbox(state: StoreState, now: Date): ParticipantNotification[] {
  const account = requireParticipantAccount(state)
  const entries: InboxEntry[] = []
  for (const event of state.events) {
    const context = { eventId: event.id, eventName: event.name }
    const eventHref = `/participant/events/${event.id}`
    for (const invite of state.participantTeamInvitations) {
      if (
        invite.eventId === event.id &&
        invite.status === "blocked" &&
        invite.invitedByAccountId === account.id &&
        invite.blockReason &&
        invite.blockedAt
      ) {
        entries.push({
          ...context,
          id: `invite-blocked:${invite.id}`,
          kind: "invite",
          title: "Team invitation blocked",
          detail: `${invite.email} could not join. ${INVITE_BLOCK_REASONS[invite.blockReason]}`,
          occurredAt: invite.blockedAt,
          href: `${eventHref}/team`,
        })
      }
      if (invite.eventId === event.id && isParticipantInviteRecipient(invite, account)) {
        entries.push({
          ...context,
          id: `invite:${invite.id}`,
          kind: "invite",
          title: "Team invitation",
          detail: "You received an invitation to join a team.",
          occurredAt: invite.createdAt,
          href: participantPaths.invite(invite.id),
        })
      }
    }
    const application = state.applications.find(
      (row) => row.participantAccountId === account.id && row.eventId === event.id,
    )
    if (!application) {
      continue
    }
    for (const entry of application.history) {
      const message = {
        submitted: ["Application submitted", "The organizer has received your application."],
        approved: ["Application approved", "Your event workspace is ready."],
        rejected: ["Application decision", "The organizer did not accept your application."],
        withdrawn: ["Application withdrawn", "Your application was withdrawn."],
      }[entry.action]
      entries.push({
        ...context,
        id: `application:${application.id}:${entry.id}`,
        kind: "application",
        title: message[0],
        detail: message[1],
        occurredAt: entry.at,
        href: eventHref,
      })
    }
    if (application.status !== "approved") {
      continue
    }
    const publication = state.participantResults.find(({ eventId }) => eventId === event.id)
    if (publication) {
      entries.push({
        ...context,
        id: `results:${event.id}:${publication.publishedAt}`,
        kind: "results",
        title: "Results published",
        detail: "Your hackathon outcome is available.",
        occurredAt: publication.publishedAt,
        href: `${eventHref}/results`,
      })
    }
    const deadline = event.deadlines.submissions
    const project = state.submissions.find(
      (row) => row.eventId === event.id && row.teamId === application.teamId,
    )
    if (deadline && !project?.submittedAt) {
      const due = getDeadlineInstant(deadline)
      const remaining = due.getTime() - now.getTime()
      if (remaining > 0 && remaining <= REMINDER_WINDOW_MS) {
        entries.push({
          ...context,
          id: `deadline:${event.id}:${deadline}`,
          kind: "deadline",
          title: "Submission deadline approaching",
          detail: "Finish and submit your project before the deadline.",
          occurredAt: new Date(due.getTime() - REMINDER_WINDOW_MS).toISOString(),
          href: `${eventHref}/submission`,
        })
      }
    }
  }
  const read = new Set(state.participantReadNotifications[account.id] ?? [])
  return entries
    .map((entry) => ({ ...entry, read: read.has(entry.id) }))
    .sort(
      (first, second) =>
        second.occurredAt.localeCompare(first.occurredAt) || first.id.localeCompare(second.id),
    )
}

/**
 * Loads the signed-in participant's inbox.
 * @return Notifications across their hackathons.
 */
export function listParticipantNotifications() {
  return simulateRequest(() => buildInbox(readStore(), new Date()))
}

/**
 * Marks one or all current notifications as read for the signed-in account.
 * @param ids - Notifications to mark, or undefined to mark the whole inbox.
 * @return A promise that resolves after saving.
 */
export function markParticipantNotificationsRead(ids?: string[]) {
  return simulateRequest(() => {
    writeStore((state) => {
      const account = requireParticipantAccount(state)
      const selected = ids ? new Set(ids) : null
      const read = new Set(state.participantReadNotifications[account.id] ?? [])
      for (const entry of buildInbox(state, new Date())) {
        if (!selected || selected.has(entry.id)) {
          read.add(entry.id)
        }
      }
      return {
        ...state,
        participantReadNotifications: {
          ...state.participantReadNotifications,
          [account.id]: [...read],
        },
      }
    })
  })
}
