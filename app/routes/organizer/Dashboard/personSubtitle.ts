import { differenceInCalendarDays } from "date-fns"

import type { Member } from "~/features/people/types"

export const RECENTLY_JOINED_DAYS = 14

/**
 * Describes a member's state for the People card.
 * @param member - The member.
 * @param now - Current moment.
 * @return "Invitation pending", "Recently joined" or "Active".
 */
export function getPersonSubtitle(member: Member, now: Date): string {
  if (member.status === "invited") {
    return "Invitation pending"
  }

  if (member.joinedAt) {
    const daysSinceJoined = differenceInCalendarDays(now, new Date(member.joinedAt))

    if (daysSinceJoined <= RECENTLY_JOINED_DAYS) {
      return "Recently joined"
    }
  }

  return "Active"
}
