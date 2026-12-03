import { getDeadlineInstant } from "~/features/events/deadlines"
import { getRequirementResults } from "~/features/submissions/status"
import type { Submission, SubmissionLinks } from "~/features/submissions/types"
import type { StoreState } from "~/services/mockStore/types"
import { readStore, simulateRequest, writeStore } from "~/services/mockStore/store"

export interface ParticipantSubmissionInput {
  projectName: string
  trackId: string | null
  description: string
  links: SubmissionLinks
  customFields: Record<string, string>
}

/**
 * Finds the approved participant and their event and joined team.
 * @param state - Current mock store.
 * @param eventId - Event id.
 * @return Participant submission context.
 */
function getSubmissionContext(state: StoreState, eventId: string) {
  const account = state.participantAccounts.find(
    (item) => item.id === state.participantSessionAccountId,
  )
  const event = state.events.find((item) => item.id === eventId && item.publishedAt)
  const application = state.applications.find(
    (item) =>
      item.eventId === eventId &&
      item.participantAccountId === account?.id &&
      item.status === "approved",
  )
  if (!account || !event || !application)
    throw new Error("An approved application is required to access submissions.")
  const team = state.teams.find(
    (item) =>
      item.eventId === eventId &&
      item.members.some(
        (member) => member.applicationId === application.id && member.status === "joined",
      ),
  )
  if (!event.allowTeams && team && team.members.length !== 1)
    throw new Error(
      "Your event requires an individual submission. Contact the organizer about your team.",
    )
  const joinedSize = team?.members.filter(({ status }) => status === "joined").length ?? 0
  const teamBelowMinimum = event.allowTeams && joinedSize < event.minTeamSize
  const submission = team
    ? state.submissions.find((item) => item.eventId === eventId && item.teamId === team.id)
    : undefined
  const closed = Boolean(
    event.deadlines.submissions &&
    getDeadlineInstant(event.deadlines.submissions).getTime() <= Date.now(),
  )
  return { account, event, application, team, submission, closed, teamBelowMinimum }
}

/**
 * Loads the participant's project and submission permissions.
 * @param eventId - Event id.
 * @return Event, team, project and deadline information.
 */
export function loadParticipantSubmission(eventId: string) {
  return simulateRequest(() => getSubmissionContext(readStore(), eventId))
}

/**
 * Verifies that a URL uses an allowed web protocol.
 * @param value - URL entered by the participant.
 * @return True for an empty value or a valid HTTP(S) URL.
 */
function isSafeUrl(value: string | null): boolean {
  if (!value?.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      !parsed.username &&
      !parsed.password
    )
  } catch {
    return false
  }
}

/**
 * Saves a team project as a draft or final submission.
 * @param eventId - Event id.
 * @param input - Project details.
 * @param submit - Whether to submit rather than save a draft.
 * @param expectedUpdatedAt - Saved revision the editor started from.
 * @return The saved submission.
 */
export function saveParticipantSubmission(
  eventId: string,
  input: ParticipantSubmissionInput,
  submit: boolean,
  expectedUpdatedAt?: string | null,
) {
  return simulateRequest(() => {
    let saved: Submission | undefined
    writeStore((state) => {
      const { event, application, team, submission, closed, teamBelowMinimum } =
        getSubmissionContext(state, eventId)
      if (closed) throw new Error("The submission deadline has passed.")
      if (
        expectedUpdatedAt !== undefined &&
        expectedUpdatedAt !== (submission?.updatedAt ?? null)
      ) {
        throw new Error("A teammate updated this project. Reload it before saving your changes.")
      }
      if (event.allowTeams && !team) throw new Error("Join a team before working on a submission.")
      if (submit && teamBelowMinimum) {
        throw new Error(`Your team needs at least ${event.minTeamSize} joined members to submit.`)
      }
      if (input.trackId && !event.tracks.some((track) => track.id === input.trackId))
        throw new Error("Select a valid track.")
      if (!Object.values(input.links).every(isSafeUrl))
        throw new Error("Enter valid HTTP or HTTPS links.")
      const soloTeamId = `solo-${application.id}`
      if (!event.allowTeams && !team && state.teams.some((item) => item.id === soloTeamId))
        throw new Error("Your individual submission could not be created. Contact the organizer.")
      const teamId = team?.id ?? soloTeamId
      const now = new Date().toISOString()
      const next: Submission = {
        id: submission?.id ?? `submission-${crypto.randomUUID()}`,
        eventId,
        teamId,
        projectName: input.projectName.trim(),
        trackId: input.trackId || null,
        description: input.description.trim(),
        links: Object.fromEntries(
          Object.entries(input.links).map(([key, value]) => [key, value?.trim() || null]),
        ) as unknown as SubmissionLinks,
        customFields: { ...input.customFields },
        submittedAt: submission?.submittedAt ?? (submit ? now : null),
        updatedAt: now,
      }
      if ((submit || submission?.submittedAt) && !next.projectName)
        throw new Error("Enter a project name.")
      if (
        (submit || submission?.submittedAt) &&
        getRequirementResults(next, event).some((result) => !result.met)
      )
        throw new Error("Complete the required submission fields.")
      saved = next
      const soloTeam = {
        id: teamId,
        eventId,
        name: `${application.name}'s project`,
        members: [
          { applicationId: application.id, role: "owner" as const, status: "joined" as const },
        ],
      }
      return {
        ...state,
        teams: team ? state.teams : [...state.teams, soloTeam],
        applications:
          !event.allowTeams && application.teamId !== teamId
            ? state.applications.map((item) =>
                item.id === application.id ? { ...item, teamId } : item,
              )
            : state.applications,
        submissions: [...state.submissions.filter((item) => item.id !== next.id), next],
      }
    })
    if (!saved) throw new Error("Unable to save your submission.")
    return saved
  })
}
