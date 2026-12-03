import type { Member, MemberRole } from "./types"

const SELF_REMOVE_REASON = "You can't remove yourself."
const SELF_ROLE_CHANGE_REASON = "You can't change your own role."
const LAST_ADMIN_REASON = "A workspace needs at least one active administrator."

/**
 * Tells whether a member is the only active administrator.
 * @param member - Member to check.
 * @param members - Every workspace member.
 * @return True when removing or demoting them would leave no active administrator.
 */
function isOnlyActiveAdmin(member: Member, members: Member[]): boolean {
  const activeAdmins = members.filter(
    (candidate) => candidate.role === "admin" && candidate.status === "active",
  )

  return activeAdmins.length === 1 && activeAdmins[0].id === member.id
}

/**
 * Explains why a member can't be removed, if they can't.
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

  if (isOnlyActiveAdmin(member, members)) {
    return LAST_ADMIN_REASON
  }

  return null
}

/**
 * Explains why a member's role can't be changed, if it can't.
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
  if (member.id === currentUserId) {
    return SELF_ROLE_CHANGE_REASON
  }

  if (isOnlyActiveAdmin(member, members)) {
    return LAST_ADMIN_REASON
  }

  return null
}

/**
 * Tells whether a role may open Company settings and Organizer access.
 * @param role - Role of the signed-in user.
 * @return True only for administrators.
 */
export function canManageWorkspace(role: MemberRole): boolean {
  return role === "admin"
}

const HOME_PATH_BY_ROLE: Record<MemberRole, string> = {
  admin: "/dashboard",
  organizer: "/dashboard",
  judge: "/assignments",
}

/**
 * Resolves the default workspace route for a staff role.
 * @param role - Staff member role.
 * @return The workspace landing path for that role.
 */
export function getRoleHomePath(role: MemberRole): string {
  return HOME_PATH_BY_ROLE[role]
}
