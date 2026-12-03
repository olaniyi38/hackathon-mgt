import type { StoreState } from "./types"

/**
 * Removes assignments (and their scores) matching a predicate.
 * @param state - Current state.
 * @param shouldRemove - Returns true for assignments to drop.
 * @return State without those assignments and their scores.
 */
export function removeAssignmentsWhere(
  state: StoreState,
  shouldRemove: (assignment: StoreState["assignments"][number]) => boolean,
): StoreState {
  const removedIds = new Set(
    state.assignments.filter(shouldRemove).map((assignment) => assignment.id),
  )

  return {
    ...state,
    assignments: state.assignments.filter((assignment) => !removedIds.has(assignment.id)),
    scores: state.scores.filter((score) => !removedIds.has(score.assignmentId)),
  }
}

/**
 * Deletes a team with its submission, assignments and scores; frees its members.
 * @param state - Current state.
 * @param teamId - Team to delete.
 * @return The updated state.
 */
export function deleteTeamCascade(state: StoreState, teamId: string): StoreState {
  const doomedSubmissionIds = new Set(
    state.submissions.filter((submission) => submission.teamId === teamId).map((s) => s.id),
  )
  const withoutAssignments = removeAssignmentsWhere(state, (assignment) =>
    doomedSubmissionIds.has(assignment.submissionId),
  )

  return {
    ...withoutAssignments,
    teams: withoutAssignments.teams.filter((team) => team.id !== teamId),
    participantTeamInvitations: withoutAssignments.participantTeamInvitations.filter(
      (invite) => invite.teamId !== teamId,
    ),
    submissions: withoutAssignments.submissions.filter(
      (submission) => !doomedSubmissionIds.has(submission.id),
    ),
    applications: withoutAssignments.applications.map((application) =>
      application.teamId === teamId ? { ...application, teamId: null } : application,
    ),
  }
}

/**
 * Removes an applicant from their team; reassigns ownership or deletes the team if needed.
 * @param state - Current state.
 * @param applicationId - Applicant to remove.
 * @param onlyTeamId - Limit removal to this team (default: every team).
 * @return The updated state.
 */
export function removeApplicantFromTeams(
  state: StoreState,
  applicationId: string,
  onlyTeamId?: string,
): StoreState {
  let next = state

  for (const team of state.teams) {
    const entry = team.members.find((member) => member.applicationId === applicationId)

    if (!entry || (onlyTeamId && team.id !== onlyTeamId)) {
      continue
    }

    const remaining = team.members.filter((member) => member.applicationId !== applicationId)
    const joined = remaining.filter((member) => member.status === "joined")

    if (joined.length === 0) {
      next = deleteTeamCascade(next, team.id)
      continue
    }

    const ownerLeft = entry.role === "owner"
    const newOwnerId = joined[0].applicationId
    const members = remaining.map((member) =>
      ownerLeft && member.applicationId === newOwnerId
        ? { ...member, role: "owner" as const }
        : member,
    )
    next = {
      ...next,
      teams: next.teams.map((candidate) =>
        candidate.id === team.id ? { ...candidate, members } : candidate,
      ),
    }
  }

  return {
    ...next,
    applications: next.applications.map((application) =>
      application.id === applicationId && (!onlyTeamId || application.teamId === onlyTeamId)
        ? { ...application, teamId: null }
        : application,
    ),
  }
}

/**
 * Deletes an event and everything that belongs to it.
 * @param state - Current state.
 * @param eventId - Event to delete.
 * @return The updated state.
 */
export function deleteEventCascade(state: StoreState, eventId: string): StoreState {
  const submissionIds = new Set(
    state.submissions.filter((s) => s.eventId === eventId).map((s) => s.id),
  )
  const assignmentIds = new Set(
    state.assignments.filter((a) => submissionIds.has(a.submissionId)).map((a) => a.id),
  )

  const participantJoinCodes = { ...state.participantJoinCodes }
  delete participantJoinCodes[eventId]

  return {
    ...state,
    events: state.events.filter((event) => event.id !== eventId),
    participantJoinCodes,
    participantDrafts: state.participantDrafts.filter((draft) => draft.eventId !== eventId),
    participantResults: state.participantResults.filter((result) => result.eventId !== eventId),
    participantTeamInvitations: state.participantTeamInvitations.filter(
      (invite) => invite.eventId !== eventId,
    ),
    applications: state.applications.filter((a) => a.eventId !== eventId),
    teams: state.teams.filter((t) => t.eventId !== eventId),
    submissions: state.submissions.filter((s) => s.eventId !== eventId),
    assignments: state.assignments.filter((a) => !assignmentIds.has(a.id)),
    scores: state.scores.filter((score) => !assignmentIds.has(score.assignmentId)),
  }
}
