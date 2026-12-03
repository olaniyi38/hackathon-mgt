import { beforeEach, describe, expect, it } from "vitest"
import { createEmptyEvent } from "~/features/events/defaults"
import type { ParticipantAccount, ParticipantDraft } from "~/features/participant/types"
import { readStore, resetStore, writeStore } from "~/services/mockStore/store"
import {
  loadParticipantApplication,
  saveParticipantDraft,
  submitParticipantApplication,
  withdrawParticipantApplication,
  verifyParticipantIdentity,
} from "./application"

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
  id: "test-account",
  email: "ada@example.com",
  profile,
  identityVerifiedAt: null,
}
const draft: ParticipantDraft = {
  accountId: account.id,
  eventId: "test-event",
  profile,
  answers: {},
  eligibility: {},
}

beforeEach(() => {
  resetStore()
  const event = {
    ...createEmptyEvent("", new Date()),
    id: draft.eventId,
    publishedAt: new Date().toISOString(),
    questions: [],
    eligibility: [],
    identityVerification: false,
  }
  writeStore((state) => ({
    ...state,
    events: [...state.events, event],
    participantAccounts: [account],
    participantSessionAccountId: account.id,
    participantJoinCodes: { [event.id]: "JOIN-123" },
    participantDrafts: [],
  }))
})

describe("participant applications", () => {
  it("requires a real join code before saving or submitting, and leaves no state on failure", async () => {
    await expect(saveParticipantDraft(draft, "")).rejects.toThrow("valid event code")
    await expect(submitParticipantApplication(draft, "wrong")).rejects.toThrow("valid event code")
    expect(readStore().participantDrafts).toEqual([])
    expect(readStore().applications.some((item) => item.participantAccountId === account.id)).toBe(
      false,
    )
  })

  it("resumes a saved draft after code regeneration and submits a snapshot once", async () => {
    await saveParticipantDraft(draft, "JOIN-123")
    writeStore((state) => ({ ...state, participantJoinCodes: { [draft.eventId]: "NEW-456" } }))
    const updatedDraft = { ...draft, profile: { ...profile, firstName: "Updated" } }
    await saveParticipantDraft(updatedDraft, "")
    expect((await loadParticipantApplication(draft.eventId)).draft?.profile.firstName).toBe(
      "Updated",
    )
    await submitParticipantApplication(updatedDraft, "")
    expect(
      (await loadParticipantApplication(draft.eventId)).application?.profileSnapshot?.firstName,
    ).toBe("Updated")
    expect(readStore().participantAccounts[0].profile.firstName).toBe("Updated")
    expect(readStore().participantDrafts).toEqual([])
    await expect(submitParticipantApplication(updatedDraft, "NEW-456")).rejects.toThrow("already")
    await withdrawParticipantApplication(draft.eventId)
    expect((await loadParticipantApplication(draft.eventId)).application?.status).toBe("withdrawn")
    await expect(withdrawParticipantApplication(draft.eventId)).rejects.toThrow("Only pending")
  })
  it("reuses a verified account and its profile for a second event", async () => {
    const secondEvent = {
      ...createEmptyEvent("", new Date()),
      id: "second-event",
      publishedAt: new Date().toISOString(),
      questions: [],
      eligibility: [],
      identityVerification: true,
    }
    writeStore((state) => ({
      ...state,
      events: [...state.events, secondEvent],
      participantJoinCodes: { ...state.participantJoinCodes, [secondEvent.id]: "MORE-123" },
    }))
    const secondDraft = { ...draft, eventId: secondEvent.id }
    await expect(submitParticipantApplication(secondDraft, "MORE-123")).rejects.toThrow(
      "required fields",
    )
    const verifiedAt = await verifyParticipantIdentity()
    const updatedDraft = { ...draft, profile: { ...profile, occupation: "Designer" } }
    await submitParticipantApplication(updatedDraft, "JOIN-123")
    const next = await loadParticipantApplication(secondEvent.id, "MORE-123")
    expect(next.account.identityVerifiedAt).toBe(verifiedAt)
    expect(next.account.profile.occupation).toBe("Designer")
    await submitParticipantApplication(
      { ...secondDraft, profile: next.account.profile },
      "MORE-123",
    )
    expect((await loadParticipantApplication(secondEvent.id)).application?.status).toBe("pending")
  })
  it("accepts an event-specific invitation in place of a join code only for its recipient", async () => {
    writeStore((state) => ({
      ...state,
      events: state.events.map((event) =>
        event.id === draft.eventId
          ? { ...event, allowTeams: true, participantInvitations: true }
          : event,
      ),
      teams: [
        ...state.teams,
        { id: "inviting-team", eventId: draft.eventId, name: "Team", members: [] },
      ],
      participantTeamInvitations: [
        {
          id: "wrong-recipient",
          eventId: draft.eventId,
          teamId: "inviting-team",
          email: "other@example.com",
          invitedByAccountId: "owner",
          status: "accepted",
          createdAt: "2026-01-01",
        },
        {
          id: "accepted-invite",
          eventId: draft.eventId,
          teamId: "inviting-team",
          email: account.email,
          invitedByAccountId: "owner",
          status: "accepted",
          createdAt: "2026-01-01",
        },
      ],
    }))
    await expect(saveParticipantDraft(draft, "", "wrong-recipient")).rejects.toThrow(
      "valid event code",
    )
    expect((await loadParticipantApplication(draft.eventId, "", "accepted-invite")).allowed).toBe(
      true,
    )
    await submitParticipantApplication(draft, "", "accepted-invite")
    expect((await loadParticipantApplication(draft.eventId)).application?.status).toBe("pending")
  })
})
