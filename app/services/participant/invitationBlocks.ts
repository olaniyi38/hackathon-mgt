import type { Application } from "~/features/applications/types"
import { isActiveParticipantInvite } from "~/features/participant/invitationStatus"
import type { ParticipantInviteBlockReason } from "~/features/participant/types"
import type { StoreState } from "../mockStore/types"
import { isParticipantInviteRecipient } from "./inviteAccess"

/**
 * Releases a participant's reserved invite slots and records the reason for the inviter.
 * @param state - Current workspace.
 * @param application - Application whose status now blocks team invitations.
 * @param reason - The event application decision.
 * @param at - Time of the decision.
 * @return Workspace with applicable invites blocked.
 */
export function blockParticipantInvitesForApplication(
  state: StoreState,
  application: Application,
  reason: ParticipantInviteBlockReason,
  at: string,
): StoreState {
  const account = state.participantAccounts.find(
    ({ id }) => id === application.participantAccountId,
  )
  const recipient = { id: application.participantAccountId, email: application.email }
  const invitations = state.participantTeamInvitations.map((invite) => {
    const matches =
      isParticipantInviteRecipient(invite, recipient) ||
      Boolean(account && isParticipantInviteRecipient(invite, account))
    if (invite.eventId !== application.eventId || !isActiveParticipantInvite(invite) || !matches) {
      return invite
    }
    return { ...invite, status: "blocked" as const, blockReason: reason, blockedAt: at }
  })
  return { ...state, participantTeamInvitations: invitations }
}
