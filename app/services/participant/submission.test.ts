import { beforeEach, describe, expect, it } from "vitest"
import { createEmptyEvent } from "~/features/events/defaults"
import type { ParticipantAccount } from "~/features/participant/types"
import { readStore, resetStore, writeStore } from "~/services/mockStore/store"
import {
  loadParticipantSubmission,
  saveParticipantSubmission,
  type ParticipantSubmissionInput,
} from "./submission"

const profile = {
  firstName: "Ada",
  lastName: "Doe",
  phone: "123",
  dateOfBirth: "2000-01-01",
  gender: "Female",
  address: "Lagos",
  occupation: "Engineer",
  fieldOfStudy: "Computing",
  degree: "BSc",
  experience: "2",
  preferredLanguage: "TypeScript",
}
const account: ParticipantAccount = {
  id: "account",
  email: "ada@example.com",
  profile,
  identityVerifiedAt: null,
}
const event = {
  ...createEmptyEvent("", new Date()),
  id: "event",
  publishedAt: new Date().toISOString(),
  allowTeams: false,
  requirements: [{ id: "desc", label: "Project description", enabled: true, isCustom: false }],
}
const input: ParticipantSubmissionInput = {
  projectName: "Project",
  trackId: null,
  description: "Description",
  links: { demo: null, repository: null, video: null, extraFile: null },
  customFields: {},
}

beforeEach(() => {
  resetStore()
  writeStore((state) => ({
    ...state,
    events: [...state.events, event],
    participantAccounts: [account],
    participantSessionAccountId: account.id,
    applications: [
      ...state.applications,
      {
        id: "application",
        eventId: event.id,
        participantAccountId: account.id,
        name: "Ada Doe",
        email: account.email,
        appliedAt: new Date().toISOString(),
        status: "approved",
        answers: [],
        eligibility: [],
        teamId: null,
        history: [],
      },
    ],
  }))
})

describe("participant submissions", () => {
  it("creates a solo team and preserves the submission id and submitted state when editing", async () => {
    const draft = await saveParticipantSubmission(event.id, input, false)
    expect(
      readStore().teams.find((team) => team.id === draft.teamId)?.members[0].applicationId,
    ).toBe("application")
    expect(readStore().applications.find((item) => item.id === "application")?.teamId).toBe(
      draft.teamId,
    )
    const submitted = await saveParticipantSubmission(event.id, input, true)
    const updated = await saveParticipantSubmission(
      event.id,
      { ...input, projectName: "Updated" },
      false,
    )
    expect(updated.id).toBe(draft.id)
    expect(updated.submittedAt).toBe(submitted.submittedAt)
    expect((await loadParticipantSubmission(event.id)).submission?.projectName).toBe("Updated")
  })
  it("rejects unsafe links and incomplete final submissions without creating a solo team", async () => {
    await expect(
      saveParticipantSubmission(
        event.id,
        { ...input, links: { ...input.links, demo: "javascript:alert(1)" } },
        false,
      ),
    ).rejects.toThrow("HTTP or HTTPS")
    await expect(
      saveParticipantSubmission(event.id, { ...input, description: "" }, true),
    ).rejects.toThrow("required")
    expect(readStore().teams.some((team) => team.id === "solo-application")).toBe(false)
  })
  it("rejects unapproved participants and team events without joined membership", async () => {
    writeStore((state) => ({
      ...state,
      events: state.events.map((item) =>
        item.id === event.id ? { ...item, allowTeams: true } : item,
      ),
    }))
    await expect(saveParticipantSubmission(event.id, input, true)).rejects.toThrow("Join a team")
    writeStore((state) => ({
      ...state,
      applications: state.applications.map((item) =>
        item.id === "application" ? { ...item, status: "pending" } : item,
      ),
    }))
    await expect(loadParticipantSubmission(event.id)).rejects.toThrow("approved")
  })
  it("rejects edits after the deadline", async () => {
    writeStore((state) => ({
      ...state,
      events: state.events.map((item) =>
        item.id === event.id
          ? { ...item, deadlines: { ...item.deadlines, submissions: "2000-01-01" } }
          : item,
      ),
    }))
    await expect(saveParticipantSubmission(event.id, input, true)).rejects.toThrow("deadline")
  })
  it("shares one team submission and prevents a non-member from overwriting it", async () => {
    const secondAccount = { ...account, id: "second", email: "second@example.com" }
    const otherAccount = { ...account, id: "other", email: "other@example.com" }
    writeStore((state) => ({
      ...state,
      events: state.events.map((item) =>
        item.id === event.id ? { ...item, allowTeams: true } : item,
      ),
      participantAccounts: [...state.participantAccounts, secondAccount, otherAccount],
      applications: [
        ...state.applications,
        ...[secondAccount, otherAccount].map((participant) => ({
          id: `application-${participant.id}`,
          eventId: event.id,
          participantAccountId: participant.id,
          name: participant.id,
          email: participant.email,
          appliedAt: new Date().toISOString(),
          status: "approved" as const,
          answers: [],
          eligibility: [],
          teamId: null,
          history: [],
        })),
      ],
      teams: [
        ...state.teams,
        {
          id: "shared-team",
          eventId: event.id,
          name: "Team",
          members: [
            { applicationId: "application", role: "owner" as const, status: "joined" as const },
            {
              applicationId: "application-second",
              role: "member" as const,
              status: "joined" as const,
            },
          ],
        },
      ],
    }))
    const first = await saveParticipantSubmission(event.id, input, false)
    writeStore((state) => ({ ...state, participantSessionAccountId: secondAccount.id }))
    const second = await saveParticipantSubmission(
      event.id,
      { ...input, projectName: "Shared update" },
      true,
    )
    expect(second.id).toBe(first.id)
    writeStore((state) => ({ ...state, participantSessionAccountId: otherAccount.id }))
    await expect(saveParticipantSubmission(event.id, input, true)).rejects.toThrow("Join a team")
    expect(
      readStore().submissions.find((submission) => submission.id === first.id)?.projectName,
    ).toBe("Shared update")
  })
  it("preserves the saved revision when another editor attempts a stale write", async () => {
    const draft = await saveParticipantSubmission(event.id, input, false, null)
    await expect(
      saveParticipantSubmission(event.id, { ...input, projectName: "Stale" }, false, null),
    ).rejects.toThrow("A teammate updated")
    expect((await loadParticipantSubmission(event.id)).submission).toMatchObject({
      id: draft.id,
      projectName: input.projectName,
    })
  })
})
