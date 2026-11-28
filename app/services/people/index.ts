import { getRemoveBlockReason, getRoleChangeBlockReason } from "~/features/people/permissions"
import type { Member, MemberRole } from "~/features/people/types"

import { readStore, simulateRequest, writeStore } from "../mockStore/store"

export const DUPLICATE_MEMBER_MESSAGE = "This person already has access."
export const MEMBER_NOT_FOUND_MESSAGE = "Person not found."

export interface InviteMemberInput {
  email: string
  role: MemberRole
}

/**
 * Finds a member or throws.
 * @param members - Members to search.
 * @param id - Member id.
 * @return The matching member.
 */
function requireMember(members: Member[], id: string): Member {
  const found = members.find((member) => member.id === id)

  if (!found) {
    throw new Error(MEMBER_NOT_FOUND_MESSAGE)
  }

  return found
}

/**
 * Derives a display name from an email's local part, capitalised.
 * @param email - Lowercased email address.
 * @return Name such as "Jane" for jane@x.com.
 */
function getNameFromEmail(email: string): string {
  const localPart = email.split("@")[0]
  const words = localPart.split(/[._-]+/).filter(Boolean)
  const capitalised = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  return capitalised.join(" ") || localPart
}

/**
 * Lists every workspace member.
 * @return Promise of the members.
 */
export function listMembers(): Promise<Member[]> {
  return simulateRequest(() => [...readStore().members])
}

/**
 * Invites a person to the workspace.
 * @param input - Email and role.
 * @return Promise of the new invited member; rejects on a duplicate email.
 */
export function inviteMember(input: InviteMemberInput): Promise<Member> {
  return simulateRequest(() => {
    const email = input.email.trim().toLowerCase()
    const exists = readStore().members.some((member) => member.email.toLowerCase() === email)

    if (exists) {
      throw new Error(DUPLICATE_MEMBER_MESSAGE)
    }

    const created: Member = {
      id: `member-${crypto.randomUUID()}`,
      name: getNameFromEmail(email),
      email,
      role: input.role,
      status: "invited",
      invitedAt: new Date().toISOString(),
      joinedAt: null,
    }

    writeStore((current) => ({ ...current, members: [...current.members, created] }))
    return created
  })
}

/**
 * Re-sends an invitation, refreshing its invited date.
 * @param id - Member id.
 * @return Promise of the updated member.
 */
export function resendInvitation(id: string): Promise<Member> {
  return simulateRequest(() => {
    requireMember(readStore().members, id)
    const invitedAt = new Date().toISOString()
    let updated: Member | null = null

    writeStore((current) => ({
      ...current,
      members: current.members.map((member) => {
        if (member.id !== id) {
          return member
        }

        updated = { ...member, invitedAt }
        return updated
      }),
    }))

    return updated as unknown as Member
  })
}

/**
 * Changes a member's role.
 * @param id - Member id.
 * @param role - New role.
 * @return Promise of the updated member; rejects when the guard blocks it.
 */
export function changeMemberRole(id: string, role: MemberRole): Promise<Member> {
  return simulateRequest(() => {
    const state = readStore()
    const member = requireMember(state.members, id)
    const blockReason = getRoleChangeBlockReason(member, state.members, state.currentUserId)

    if (blockReason && role !== member.role) {
      throw new Error(blockReason)
    }

    const updated: Member = { ...member, role }

    writeStore((current) => ({
      ...current,
      members: current.members.map((candidate) => (candidate.id === id ? updated : candidate)),
    }))

    return updated
  })
}

/**
 * Removes a member and drops them from every event's judges.
 * @param id - Member id.
 * @return Promise of the removed member's id; rejects when the guard blocks it.
 */
export function removeMember(id: string): Promise<string> {
  return simulateRequest(() => {
    const state = readStore()
    const member = requireMember(state.members, id)
    const blockReason = getRemoveBlockReason(member, state.members, state.currentUserId)

    if (blockReason) {
      throw new Error(blockReason)
    }

    writeStore((current) => ({
      ...current,
      members: current.members.filter((candidate) => candidate.id !== id),
      events: current.events.map((event) => ({
        ...event,
        judgeIds: event.judgeIds.filter((judgeId) => judgeId !== id),
      })),
    }))

    return id
  })
}
