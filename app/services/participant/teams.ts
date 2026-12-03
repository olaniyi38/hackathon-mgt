import {
  INVITE_BLOCK_REASONS,
  isActiveParticipantInvite,
} from "~/features/participant/invitationStatus"
import { blockParticipantInvitesForApplication } from "./invitationBlocks"
import { isParticipantInviteRecipient } from "./inviteAccess"
import type { StoreState } from "~/services/mockStore/types"
import { isParticipantApplicationOpen } from "~/features/participant/eventTiming"
import type { Team } from "~/features/teams/types"
import { readStore, simulateRequest, writeStore } from "~/services/mockStore/store"

/**
 * Reads the signed-in participant and their event application.
 * @param state - Current workspace.
 * @param eventId - Event identifier.
 * @return Participant account and optional application.
 */
function getParticipant(state: StoreState, eventId: string) {
  const account = state.participantAccounts.find(
    (item) => item.id === state.participantSessionAccountId,
  )
  if (!account) throw new Error("Sign in to continue.")
  const application = state.applications.find(
    (item) => item.eventId === eventId && item.participantAccountId === account.id,
  )
  return { account, application }
}

/**
 * Loads a participant's event team and related information.
 * @param eventId - Event identifier.
 * @return Event, application, team, members and invitations.
 */
export function getParticipantTeam(eventId: string) {
  return simulateRequest(() => {
    const state = readStore()
    const { application } = getParticipant(state, eventId)
    const event = state.events.find((item) => item.id === eventId)
    if (!event || !application) throw new Error("Your application for this event was not found.")
    const team =
      application.status === "approved"
        ? (state.teams.find(
            (item) =>
              item.id === application.teamId &&
              item.eventId === eventId &&
              item.members.some(
                ({ applicationId, status }) =>
                  applicationId === application.id && status === "joined",
              ),
          ) ?? null)
        : null
    const isOwner = team?.members.some(
      ({ applicationId, role, status }) =>
        applicationId === application.id && role === "owner" && status === "joined",
    )
    return {
      event,
      application,
      team,
      members: (team?.members ?? [])
        .filter((member) => member.status === "joined")
        .map((member) => {
          const application = state.applications.find(
            (item) => item.id === member.applicationId && item.eventId === eventId,
          )
          return {
            applicationId: member.applicationId,
            role: member.role,
            name: application?.name ?? "Team member",
          }
        }),
      invitations: isOwner
        ? state.participantTeamInvitations.filter(
            (item) =>
              item.teamId === team?.id && (item.status === "pending" || item.status === "blocked"),
          )
        : [],
    }
  })
}

/**
 * Creates a team for an approved participant.
 * @param eventId - Event identifier.
 * @param name - Team name.
 * @return Created team.
 */
export function createParticipantTeam(eventId: string, name: string) {
  return simulateRequest(() => {
    let createdId = ""
    writeStore((state) => {
      const { application } = getParticipant(state, eventId)
      const event = state.events.find((item) => item.id === eventId)
      const trimmedName = name.trim()
      if (!event?.allowTeams || !application || application.status !== "approved")
        throw new Error("An approved application is required to create a team.")
      if (application.teamId) throw new Error("You already belong to a team.")
      if (!trimmedName) throw new Error("Enter a team name.")
      createdId = crypto.randomUUID()
      const team = {
        id: createdId,
        eventId,
        name: trimmedName,
        members: [
          { applicationId: application.id, role: "owner" as const, status: "joined" as const },
        ],
      }
      return {
        ...state,
        teams: [...state.teams, team],
        applications: state.applications.map((item) =>
          item.id === application.id ? { ...item, teamId: createdId } : item,
        ),
      }
    })
    return createdId
  })
}

/**
 * Counts joined members and invitations reserving a team place.
 * @param state - Current workspace.
 * @param team - Team being checked.
 * @return Number of occupied or reserved places.
 */
function reservedTeamPlaces(state: StoreState, team: Team): number {
  const joined = team.members.filter((member) => member.status === "joined")
  const joinedApplicants = state.applications.filter((application) =>
    joined.some((member) => member.applicationId === application.id),
  )
  const reserved = state.participantTeamInvitations.filter(
    (invite) =>
      invite.teamId === team.id &&
      isActiveParticipantInvite(invite) &&
      !joinedApplicants.some((application) =>
        isParticipantInviteRecipient(invite, {
          id: application.participantAccountId,
          email: application.email,
        }),
      ),
  )
  return joined.length + reserved.length
}

/**
 * Checks whether the inviting account remains the approved owner.
 * @param state - Current workspace.
 * @param team - Invited team.
 * @param accountId - Original inviter.
 * @return Whether the owner is still eligible.
 */
function inviterIsOwner(state: StoreState, team: Team, accountId: string): boolean {
  return team.members.some(
    (member) =>
      member.role === "owner" &&
      member.status === "joined" &&
      state.applications.some(
        (application) =>
          application.id === member.applicationId &&
          application.participantAccountId === accountId &&
          application.eventId === team.eventId &&
          application.status === "approved",
      ),
  )
}

/**
 * Creates an invitation to a team.
 * @param eventId - Event identifier.
 * @param email - Invitee email.
 * @return Created invitation.
 */
export function createParticipantTeamInvite(eventId: string, email: string) {
  return simulateRequest(() => {
    const normalized = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
      throw new Error("Enter a valid email address.")
    let invitationId = ""
    writeStore((state) => {
      const { account, application } = getParticipant(state, eventId)
      const event = state.events.find((item) => item.id === eventId)
      const team = state.teams.find(
        (item) => item.id === application?.teamId && item.eventId === eventId,
      )
      if (
        !event?.allowTeams ||
        !event.participantInvitations ||
        application?.status !== "approved" ||
        !team ||
        !team.members.some(
          (member) =>
            member.applicationId === application.id &&
            member.role === "owner" &&
            member.status === "joined",
        )
      )
        throw new Error("Only the team owner can invite participants to this event.")
      const invitee = state.participantAccounts.find(({ email }) => email === normalized)
      const inviteeApplication = state.applications.find(
        (item) =>
          item.eventId === eventId &&
          (item.email.trim().toLowerCase() === normalized ||
            Boolean(invitee && item.participantAccountId === invitee.id)),
      )
      if (inviteeApplication?.status === "rejected" || inviteeApplication?.status === "withdrawn") {
        throw new Error(
          `Unable to invite this participant. ${INVITE_BLOCK_REASONS[inviteeApplication.status]}`,
        )
      }
      if (reservedTeamPlaces(state, team) >= event.maxTeamSize)
        throw new Error("This team is full.")
      if (normalized === account.email.toLowerCase())
        throw new Error("You are already on this team.")
      if (
        (state.participantTeamInvitations ?? []).some(
          (item) =>
            item.eventId === eventId &&
            item.email === normalized &&
            isActiveParticipantInvite(item),
        )
      )
        throw new Error("This person already has an invitation.")
      invitationId = crypto.randomUUID()
      const invitation = {
        id: invitationId,
        eventId,
        teamId: team.id,
        email: normalized,
        invitedByAccountId: account.id,
        status: "pending" as const,
        createdAt: new Date().toISOString(),
      }
      return {
        ...state,
        participantTeamInvitations: [...(state.participantTeamInvitations ?? []), invitation],
      }
    })
    return invitationId
  })
}

/**
 * Resolves an invitation and its event and team.
 * @param inviteId - Invitation identifier.
 * @return Invitation details and the signed-in account, if any.
 */
export function resolveParticipantInvite(inviteId: string) {
  return simulateRequest(() => {
    const state = readStore()
    const invitation = (state.participantTeamInvitations ?? []).find((item) => item.id === inviteId)
    const event = state.events.find((item) => item.id === invitation?.eventId)
    const team = state.teams.find(
      (item) => item.id === invitation?.teamId && item.eventId === invitation.eventId,
    )
    const account =
      state.participantAccounts.find((item) => item.id === state.participantSessionAccountId) ??
      null
    if (!invitation || !event || !team) throw new Error("This invitation is no longer available.")
    const matchesRecipient = account ? isParticipantInviteRecipient(invitation, account) : false
    const application =
      account && matchesRecipient
        ? state.applications.find(
            (item) => item.eventId === event.id && item.participantAccountId === account.id,
          )
        : null
    return { invitation, event, team, account, application, matchesRecipient }
  })
}

/**
 * Adds an approved participant to an invited team if eligible.
 * @param state - Current store state.
 * @param applicationId - Approved application identifier.
 * @return Updated state, or unchanged state when no accepted invitation can be fulfilled.
 */
export function activateAcceptedTeamInvite(state: StoreState, applicationId: string): StoreState {
  const application = state.applications.find((item) => item.id === applicationId)
  if (!application || application.status !== "approved" || application.teamId) return state
  const invitation = (state.participantTeamInvitations ?? []).find(
    (item) =>
      item.status === "accepted" &&
      item.eventId === application.eventId &&
      isParticipantInviteRecipient(item, {
        id: application.participantAccountId,
        email: application.email,
      }),
  )
  const team = state.teams.find(
    (item) => item.id === invitation?.teamId && item.eventId === application.eventId,
  )
  const event = state.events.find((item) => item.id === application.eventId)
  if (
    !team ||
    !event?.allowTeams ||
    !event.participantInvitations ||
    !invitation ||
    !inviterIsOwner(state, team, invitation.invitedByAccountId) ||
    team.members.filter((member) => member.status === "joined").length >= event.maxTeamSize
  )
    return state
  return {
    ...state,
    teams: state.teams.map((item) =>
      item.id === team.id
        ? {
            ...item,
            members: [
              ...item.members,
              { applicationId, role: "member" as const, status: "joined" as const },
            ],
          }
        : item,
    ),
    applications: state.applications.map((item) =>
      item.id === applicationId ? { ...item, teamId: team.id } : item,
    ),
  }
}

/**
 * Accepts or declines an invitation for the signed-in recipient.
 * @param inviteId - Invitation identifier.
 * @param decision - Recipient's decision.
 * @return Event and destination following the decision.
 */
export function respondParticipantInvite(inviteId: string, decision: "accepted" | "declined") {
  return simulateRequest(() => {
    let blockMessage = ""
    let eventId = ""
    let destination: "apply" | "event" | "switcher" = "switcher"
    writeStore((state) => {
      const invitation = (state.participantTeamInvitations ?? []).find(
        (item) => item.id === inviteId,
      )
      if (!invitation || invitation.status !== "pending")
        throw new Error("This invitation is no longer available.")
      const { account, application } = getParticipant(state, invitation.eventId)
      if (account.email.trim().toLowerCase() !== invitation.email)
        throw new Error("Sign in with the email address that received this invitation.")
      const event = state.events.find((item) => item.id === invitation.eventId)
      const team = state.teams.find(
        (item) => item.id === invitation.teamId && item.eventId === invitation.eventId,
      )
      if (
        !event?.allowTeams ||
        !event.participantInvitations ||
        !team ||
        !inviterIsOwner(state, team, invitation.invitedByAccountId)
      )
        throw new Error("This team is no longer available.")
      if (decision === "accepted") {
        if (!application && !isParticipantApplicationOpen(event, new Date()))
          throw new Error("Applications for this event have closed.")
        if (application?.status === "rejected" || application?.status === "withdrawn") {
          blockMessage = INVITE_BLOCK_REASONS[application.status]
          return blockParticipantInvitesForApplication(
            state,
            application,
            application.status,
            new Date().toISOString(),
          )
        }
        if (application?.teamId) throw new Error("You already belong to a team.")
        if (reservedTeamPlaces(state, team) > event.maxTeamSize)
          throw new Error("This team is full.")
        if (
          (state.participantTeamInvitations ?? []).some(
            (item) =>
              item.id !== invitation.id &&
              item.eventId === invitation.eventId &&
              isParticipantInviteRecipient(item, account) &&
              item.status === "accepted",
          )
        )
          throw new Error("You have already accepted another team invitation for this event.")
      }
      eventId = invitation.eventId
      destination = decision === "declined" ? "switcher" : application ? "event" : "apply"
      const updated = {
        ...state,
        participantTeamInvitations: state.participantTeamInvitations.map((item) =>
          item.id === inviteId
            ? {
                ...item,
                status: decision,
                acceptedByAccountId: decision === "accepted" ? account.id : undefined,
              }
            : item,
        ),
      }
      return decision === "accepted" && application?.status === "approved"
        ? activateAcceptedTeamInvite(updated, application.id)
        : updated
    })
    if (blockMessage) {
      throw new Error(blockMessage)
    }
    return { eventId, destination } as {
      eventId: string
      destination: "apply" | "event" | "switcher"
    }
  })
}

/**
 * Accepts an invitation for the signed-in participant.
 * @param inviteId - Invitation identifier.
 * @return The event and next destination.
 */
export function acceptParticipantInvite(inviteId: string) {
  return respondParticipantInvite(inviteId, "accepted")
}

/**
 * Revokes an outstanding invitation and releases its reserved place.
 * @param inviteId - Invitation identifier.
 * @return Promise when the invitation is revoked.
 */
export function revokeParticipantTeamInvite(inviteId: string) {
  return simulateRequest(() => {
    writeStore((state) => {
      const invitation = (state.participantTeamInvitations ?? []).find(
        (item) => item.id === inviteId,
      )
      if (!invitation || invitation.status !== "pending")
        throw new Error("This invitation is no longer pending.")
      const { account } = getParticipant(state, invitation.eventId)
      const team = state.teams.find(
        (item) => item.id === invitation.teamId && item.eventId === invitation.eventId,
      )
      if (!team || !inviterIsOwner(state, team, account.id))
        throw new Error("Only the team owner can revoke invitations.")
      return {
        ...state,
        participantTeamInvitations: state.participantTeamInvitations.map((item) =>
          item.id === inviteId ? { ...item, status: "declined" as const } : item,
        ),
      }
    })
  })
}
