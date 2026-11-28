import { getJoinedCount } from "~/features/teams/status"
import type { Team } from "~/features/teams/types"

import { removeApplicantFromTeams, deleteTeamCascade } from "../mockStore/cascade"
import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"

export const TEAM_NOT_FOUND_MESSAGE = "Team not found"
export const APPLICANT_NOT_FOUND_MESSAGE = "Applicant not found"
export const NOT_APPROVED_MESSAGE = "Only approved applicants can join a team."
export const ALREADY_ON_TEAM_MESSAGE = "This applicant is already on a team."
export const TRANSFER_FIRST_MESSAGE = "Transfer ownership first."
export const NOT_A_MEMBER_MESSAGE = "This applicant is not a member of the team."
export const NOT_JOINED_MESSAGE = "Only joined members can own a team."

/**
 * Lists an event's teams.
 * @param eventId - Event id.
 * @return Promise of the teams.
 */
export function listTeams(eventId: string): Promise<Team[]> {
  return simulateRequest(() => readStore().teams.filter((team) => team.eventId === eventId))
}

/**
 * Finds a team or throws.
 * @param state - Current state.
 * @param teamId - Team id.
 * @return The team.
 */
function requireTeam(state: StoreState, teamId: string): Team {
  const team = state.teams.find((candidate) => candidate.id === teamId)

  if (!team) {
    throw new Error(TEAM_NOT_FOUND_MESSAGE)
  }

  return team
}

/**
 * Replaces one team's members and keeps application team links in sync.
 * @param state - Current state.
 * @param team - Team with its new members.
 * @return The updated state.
 */
function saveTeamMembers(state: StoreState, team: Team): StoreState {
  const joinedIds = new Set(
    team.members.filter((member) => member.status === "joined").map((m) => m.applicationId),
  )

  return {
    ...state,
    teams: state.teams.map((candidate) => (candidate.id === team.id ? team : candidate)),
    applications: state.applications.map((application) => {
      if (joinedIds.has(application.id)) {
        return { ...application, teamId: team.id }
      }

      return application.teamId === team.id ? { ...application, teamId: null } : application
    }),
  }
}

/**
 * Adds an approved applicant with no team to a team.
 * A pending invitation elsewhere is dropped.
 * @param teamId - Team id.
 * @param applicationId - Applicant id.
 * @return Promise of the updated team.
 */
export function addTeamMember(teamId: string, applicationId: string): Promise<Team> {
  return simulateRequest(() => {
    const state = readStore()
    const team = requireTeam(state, teamId)
    const application = state.applications.find((candidate) => candidate.id === applicationId)
    const event = state.events.find((candidate) => candidate.id === team.eventId)

    if (!application) {
      throw new Error(APPLICANT_NOT_FOUND_MESSAGE)
    }

    if (application.status !== "approved") {
      throw new Error(NOT_APPROVED_MESSAGE)
    }

    if (application.teamId) {
      throw new Error(ALREADY_ON_TEAM_MESSAGE)
    }

    const maxSize = event?.maxTeamSize ?? Number.MAX_SAFE_INTEGER

    if (getJoinedCount(team) >= maxSize) {
      throw new Error(`Team is full (${maxSize} members)`)
    }

    const withoutOtherInvites: StoreState = {
      ...state,
      teams: state.teams.map((candidate) =>
        candidate.id === team.id
          ? candidate
          : {
              ...candidate,
              members: candidate.members.filter((member) => member.applicationId !== applicationId),
            },
      ),
    }
    const members = [
      ...team.members.filter((member) => member.applicationId !== applicationId),
      { applicationId, role: "member" as const, status: "joined" as const },
    ]
    const updated = { ...team, members }
    writeStore(() => saveTeamMembers(withoutOtherInvites, updated))
    return updated
  })
}

/**
 * Removes a member (or cancels an invitation).
 * @param teamId - Team id.
 * @param applicationId - Member's application id.
 * @return Promise that resolves when done; rejects when removing the owner of a larger team.
 */
export function removeTeamMember(teamId: string, applicationId: string): Promise<void> {
  return simulateRequest(() => {
    const state = readStore()
    const team = requireTeam(state, teamId)
    const entry = team.members.find((member) => member.applicationId === applicationId)

    if (!entry) {
      throw new Error(NOT_A_MEMBER_MESSAGE)
    }

    if (entry.role === "owner" && team.members.length > 1) {
      throw new Error(TRANSFER_FIRST_MESSAGE)
    }

    if (team.members.length === 1) {
      writeStore((current) => deleteTeamCascade(current, teamId))
      return
    }

    writeStore((current) => removeApplicantFromTeams(current, applicationId, teamId))
  })
}

/**
 * Makes another joined member the team owner.
 * @param teamId - Team id.
 * @param applicationId - New owner's application id.
 * @return Promise of the updated team.
 */
export function transferOwnership(teamId: string, applicationId: string): Promise<Team> {
  return simulateRequest(() => {
    const state = readStore()
    const team = requireTeam(state, teamId)
    const target = team.members.find((member) => member.applicationId === applicationId)

    if (!target) {
      throw new Error(NOT_A_MEMBER_MESSAGE)
    }

    if (target.status !== "joined") {
      throw new Error(NOT_JOINED_MESSAGE)
    }

    const members = team.members.map((member) => ({
      ...member,
      role: member.applicationId === applicationId ? ("owner" as const) : ("member" as const),
    }))
    const updated = { ...team, members }
    writeStore((current) => saveTeamMembers(current, updated))
    return updated
  })
}
