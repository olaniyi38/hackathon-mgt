import type { ParticipantAccount, ParticipantTeamInvitation } from "~/features/participant/types"
import type { StoreState } from "../mockStore/types"

/**
 * Matches invitations by stable account ID after acceptance, or email before acceptance.
 * @param invite - Invitation being checked.
 * @param account - Participant identity.
 * @return Whether the invitation belongs to the account.
 */
export function isParticipantInviteRecipient(
  invite: ParticipantTeamInvitation,
  account: { id?: string; email: string },
): boolean {
  return invite.acceptedByAccountId
    ? invite.acceptedByAccountId === account.id
    : invite.email === account.email.trim().toLowerCase()
}

/**
 * Checks whether an accepted invitation can replace the code for a new application.
 * @param state - The current workspace.
 * @param account - The signed-in participant.
 * @param eventId - The event being applied to.
 * @param inviteId - The invitation selected by the participant.
 * @return Whether the invitation still grants entry to the application.
 */
export function hasAcceptedParticipantInvite(
  state: StoreState,
  account: ParticipantAccount,
  eventId: string,
  inviteId: string,
): boolean {
  if (!inviteId) {
    return false
  }
  const invite = state.participantTeamInvitations.find(({ id }) => id === inviteId)
  if (
    invite?.status !== "accepted" ||
    invite.eventId !== eventId ||
    !isParticipantInviteRecipient(invite, account)
  ) {
    return false
  }
  const event = state.events.find(({ id }) => id === eventId)
  const team = state.teams.find(({ id }) => id === invite.teamId)
  return Boolean(event?.allowTeams && event.participantInvitations && team?.eventId === eventId)
}
