import type { Member } from "./types"

const SELF_REMOVE_REASON = "You can't remove yourself."
const SELF_ROLE_CHANGE_REASON = "You can't change your own role."
const LAST_ORGANIZER_REASON = "A workspace needs at least one active organizer."

/**
 * Explains why a member can't be demoted or removed, if they can't.
 * @param member - Member the action targets.
 * @param members - Every workspace member.
 * @param currentUserId - Id of the signed-in member.
 * @return A user-facing reason, or `null` when the action is allowed.
 */
export function getRemoveBlockReason(
  member: Member,
  members: Member[],
  currentUserId: string,
): string | null {
  if (member.id === currentUserId) {
    return SELF_REMOVE_REASON
  }

  const activeOrganizers = members.filter(
    (candidate) => candidate.role === "organizer" && candidate.status === "active",
  )
  const isOnlyActiveOrganizer =
    activeOrganizers.length === 1 && activeOrganizers[0].id === member.id

  if (isOnlyActiveOrganizer) {
    return LAST_ORGANIZER_REASON
  }

  return null
}

/**
 * Explains why an organizer can't be changed to judge, if they can't.
 * @param member - Member whose role would change.
 * @param members - Every workspace member.
 * @param currentUserId - Id of the signed-in member.
 * @return A user-facing reason, or `null` when the change is allowed.
 */
export function getRoleChangeBlockReason(
  member: Member,
  members: Member[],
  currentUserId: string,
): string | null {
  if (member.role !== "organizer") {
    return null
  }

  if (member.id === currentUserId) {
    return SELF_ROLE_CHANGE_REASON
  }

  return getRemoveBlockReason(member, members, currentUserId)
}
