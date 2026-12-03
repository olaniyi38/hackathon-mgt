import { beforeEach, describe, expect, it } from "vitest"
import type { ParticipantAccount } from "~/features/participant/types"
import { createEmptyEvent } from "~/features/events/defaults"
import { readStore, resetStore, writeStore } from "../mockStore/store"
import {
  confirmParticipantEmailChange,
  requestParticipantEmailChange,
  saveParticipantProfile,
} from "./account"
import { listParticipantNotifications, markParticipantNotificationsRead } from "./notifications"
import { loadParticipantResources } from "./resources"
import { loadParticipantResult, publishParticipantResults } from "./results"

const profile = {
  firstName: "Ada",
  lastName: "Demo",
  phone: "08000000000",
  dateOfBirth: "2000-01-01",
  gender: "Prefer not to say",
  address: "Lagos",
  occupation: "Engineer",
  fieldOfStudy: "Computing",
  degree: "BSc",
  experience: "2",
  preferredLanguage: "TypeScript",
}
const account: ParticipantAccount = {
  id: "demo",
  email: "demo@example.test",
  profile,
  identityVerifiedAt: null,
}
const eventId = "participant-workspace-test"
const id = "test-submission"
const now = new Date()
const scoreInput = { impact: 8 }

beforeEach(() => {
  resetStore()
  const event = {
    ...createEmptyEvent("", now),
    id: eventId,
    name: "Test Challenge",
    publishedAt: now.toISOString(),
    scoresReleasedAt: null,
    criteria: [{ id: "impact", name: "Impact", description: "", maxScore: 10, weight: 100 }],
    developerDocs: {
      enabled: true,
      docUrl: "https://example.test/docs",
      credentialInstructions: "Use sample data.",
    },
  }
  writeStore((state) => ({
    ...state,
    events: [...state.events, event],
    participantSessionAccountId: account.id,
    participantAccounts: [account, { ...account, id: "other", email: "other@example.test" }],
    applications: [
      ...state.applications,
      {
        id: "app",
        participantAccountId: account.id,
        eventId,
        name: "Ada Demo",
        email: account.email,
        status: "approved",
        teamId: "team",
        appliedAt: now.toISOString(),
        answers: [],
        eligibility: [],
        profileSnapshot: profile,
        history: [
          {
            id: "approved",
            action: "approved",
            at: now.toISOString(),
            actorName: "Staff",
            reason: null,
          },
        ],
      },
    ],
    teams: [
      ...state.teams,
      {
        id: "team",
        eventId,
        name: "Team",
        members: [{ applicationId: "app", role: "owner", status: "joined" }],
      },
    ],
    submissions: [
      ...state.submissions,
      {
        id,
        eventId,
        teamId: "team",
        projectName: "My Project",
        trackId: null,
        description: "",
        links: { demo: null, repository: null, video: null, extraFile: null },
        customFields: {},
        submittedAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    ],
    assignments: [
      ...state.assignments,
      { id: "assignment", eventId, submissionId: id, judgeId: "judge" },
    ],
    scores: [
      ...state.scores,
      {
        id: "score",
        assignmentId: "assignment",
        criterionScores: scoreInput,
        status: "submitted",
        comment: "Internal note",
        participantFeedback: "Useful demo",
        updatedAt: now.toISOString(),
      },
    ],
  }))
})

/**
 * Finalizes scores for the fixture without publishing participant outcomes.
 */
function releaseFixture() {
  writeStore((state) => ({
    ...state,
    events: state.events.map((event) =>
      event.id === eventId ? { ...event, scoresReleasedAt: now.toISOString() } : event,
    ),
  }))
}

describe("local participant workspace", () => {
  it("publishes only the participant's outcome and shareable written feedback after release", async () => {
    await expect(publishParticipantResults(eventId, true)).rejects.toThrow("Release judge scores")
    releaseFixture()
    expect((await loadParticipantResult(eventId)).publishedAt).toBeNull()
    const publishedAt = await publishParticipantResults(eventId, true)
    expect(await loadParticipantResult(eventId)).toEqual({
      eventName: "Test Challenge",
      publishedAt,
      outcome: "winner",
      projectName: "My Project",
      feedback: ["Useful demo"],
    })
    writeStore((state) => ({ ...state, participantSessionAccountId: "other" }))
    await expect(loadParticipantResult(eventId)).rejects.toThrow("approved")
    await expect(loadParticipantResources(eventId)).rejects.toThrow("approved")
  })

  it("keeps opted-out feedback hidden and inbox read state private", async () => {
    releaseFixture()
    await publishParticipantResults(eventId, false)
    expect((await loadParticipantResult(eventId)).feedback).toEqual([])
    expect((await listParticipantNotifications()).map(({ kind }) => kind).sort()).toEqual([
      "application",
      "results",
    ])
    await markParticipantNotificationsRead()
    expect((await listParticipantNotifications()).every(({ read }) => read)).toBe(true)
    writeStore((state) => ({ ...state, participantSessionAccountId: "other" }))
    expect(await listParticipantNotifications()).toEqual([])
  })

  it("updates future profile data and confirms an email change without altering the application snapshot", async () => {
    await saveParticipantProfile({ ...profile, occupation: "Designer" })
    const nextEmail = await requestParticipantEmailChange("Next@Example.test")
    await expect(confirmParticipantEmailChange(nextEmail, "000000")).rejects.toThrow("incorrect")
    expect(await confirmParticipantEmailChange(nextEmail, "123456")).toMatchObject({
      id: account.id,
      email: "next@example.test",
      profile: { occupation: "Designer" },
    })
    const application = readStore().applications.find(({ id }) => id === "app")
    expect(application?.profileSnapshot?.occupation).toBe("Engineer")
    expect(application?.participantAccountId).toBe(account.id)
    expect(await loadParticipantResources(eventId)).toMatchObject({
      documentationUrl: "https://example.test/docs",
    })
  })
})
