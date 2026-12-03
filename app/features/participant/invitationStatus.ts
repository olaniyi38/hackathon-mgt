import type { ParticipantInviteBlockReason, ParticipantTeamInvitation } from "./types"

export const INVITE_BLOCK_REASONS: Record<ParticipantInviteBlockReason, string> = {
  rejected: "The application was rejected.",
  withdrawn: "The application was withdrawn.",
}

/**
 * Checks whether an invitation is still reserving a place.
 * @param invite - The invitation to inspect.
 * @return Whether the invitation is pending or accepted.
 */
export function isActiveParticipantInvite(invite: ParticipantTeamInvitation): boolean {
  return invite.status === "pending" || invite.status === "accepted"
}
