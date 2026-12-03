import { beforeEach, describe, expect, it } from "vitest"
import { createEmptyEvent } from "~/features/events/defaults"
import type { ParticipantAccount } from "~/features/participant/types"
import { decideApplications } from "~/services/applications"
import { withdrawParticipantApplication } from "./application"
import { listParticipantNotifications } from "./notifications"
import { readStore, resetStore, writeStore } from "~/services/mockStore/store"
import {
  activateAcceptedTeamInvite,
  createParticipantTeam,
  createParticipantTeamInvite,
  getParticipantTeam,
  respondParticipantInvite,
} from "./teams"

const profile = {
  firstName: "Ada",
  lastName: "Doe",
  phone: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  occupation: "",
  fieldOfStudy: "",
  degree: "",
  experience: "",
  preferredLanguage: "",
}
const owner: ParticipantAccount = {
  id: "owner",
  email: "owner@example.com",
  profile,
  identityVerifiedAt: null,
}
const guest: ParticipantAccount = {
  id: "guest",
  email: "guest@example.com",
  profile,
  identityVerifiedAt: null,
}
const application = {
  id: "owner-app",
  eventId: "event",
  participantAccountId: owner.id,
  name: "Owner",
  email: owner.email,
  appliedAt: new Date().toISOString(),
  status: "approved" as const,
  answers: [],
  eligibility: [],
  teamId: null,
  history: [],
}

beforeEach(() => {
  resetStore()
  const event = {
    ...createEmptyEvent("", new Date()),
    id: "event",
    publishedAt: new Date().toISOString(),
    allowTeams: true,
    participantInvitations: true,
    maxTeamSize: 2,
  }
  writeStore((state) => ({
    ...state,
    events: [event],
    applications: [application],
    teams: [],
    participantAccounts: [owner, guest],
    participantSessionAccountId: owner.id,
    participantTeamInvitations: [],
  }))
})

describe("participant team invitations", () => {
  it("reserves capacity and rejects invitations to the wrong account", async () => {
    await createParticipantTeam("event", "Builders")
    const inviteId = await createParticipantTeamInvite("event", guest.email)
    await expect(createParticipantTeamInvite("event", "other@example.com")).rejects.toThrow("full")
    await expect(respondParticipantInvite(inviteId, "accepted")).rejects.toThrow("email address")
    expect(readStore().participantTeamInvitations[0].status).toBe("pending")
  })
  it("returns only the current team roster and hides team details from pending applicants", async () => {
    await createParticipantTeam("event", "Builders")
    writeStore((state) => ({
      ...state,
      applications: [
        ...state.applications,
        {
          ...application,
          id: "unrelated",
          participantAccountId: guest.id,
          email: guest.email,
          name: "Private applicant",
          status: "pending",
        },
      ],
    }))
    const ownerView = await getParticipantTeam("event")
    expect(ownerView.members.map((member) => member.name)).toEqual(["Owner"])
    expect(ownerView).not.toHaveProperty("applications")
    writeStore((state) => ({ ...state, participantSessionAccountId: guest.id }))
    const guestView = await getParticipantTeam("event")
    expect(guestView.team).toBeNull()
    expect(guestView.members).toEqual([])
  })
  it("declining never creates an application and releases the reserved place", async () => {
    await createParticipantTeam("event", "Builders")
    const inviteId = await createParticipantTeamInvite("event", guest.email)
    writeStore((state) => ({ ...state, participantSessionAccountId: guest.id }))
    await respondParticipantInvite(inviteId, "declined")
    expect(readStore().applications).toHaveLength(1)
    writeStore((state) => ({ ...state, participantSessionAccountId: owner.id }))
    await expect(createParticipantTeamInvite("event", "other@example.com")).resolves.toBeTruthy()
  })
  it("joins an accepted pending applicant only after approval", async () => {
    const teamId = await createParticipantTeam("event", "Builders")
    const inviteId = await createParticipantTeamInvite("event", guest.email)
    writeStore((state) => ({ ...state, participantSessionAccountId: guest.id }))
    expect((await respondParticipantInvite(inviteId, "accepted")).destination).toBe("apply")
    const guestApplication = {
      ...application,
      id: "guest-app",
      participantAccountId: guest.id,
      email: guest.email,
      status: "pending" as const,
    }
    writeStore((state) => ({ ...state, applications: [...state.applications, guestApplication] }))
    expect(
      activateAcceptedTeamInvite(readStore(), guestApplication.id).teams[0].members,
    ).toHaveLength(1)
    writeStore((state) => ({
      ...state,
      applications: state.applications.map((item) =>
        item.id === guestApplication.id ? { ...item, status: "approved" } : item,
      ),
    }))
    const updated = activateAcceptedTeamInvite(readStore(), guestApplication.id)
    expect(updated.applications.find((item) => item.id === guestApplication.id)?.teamId).toBe(
      teamId,
    )
    expect(updated.teams[0].members).toHaveLength(2)
  })
  it.each(["rejected", "withdrawn"] as const)(
    "tells the inviter when an application is %s and frees its seat",
    async (status) => {
      await createParticipantTeam("event", "Builders")
      const inviteId = await createParticipantTeamInvite("event", guest.email)
      writeStore((state) => ({
        ...state,
        participantSessionAccountId: guest.id,
        applications: [
          ...state.applications,
          {
            ...application,
            id: "guest-app",
            email: guest.email,
            participantAccountId: guest.id,
            status: "pending",
          },
        ],
      }))
      await respondParticipantInvite(inviteId, "accepted")
      if (status === "rejected") {
        await decideApplications({
          ids: ["guest-app"],
          decision: "rejected",
          reason: "Private decision note",
        })
      } else {
        await withdrawParticipantApplication("event")
      }
      expect(
        readStore().participantTeamInvitations.find(({ id }) => id === inviteId),
      ).toMatchObject({
        status: "blocked",
        blockReason: status,
      })
      await expect(respondParticipantInvite(inviteId, "accepted")).rejects.toThrow(
        "no longer available",
      )
      expect(
        (await listParticipantNotifications()).some(
          ({ title }) => title === "Team invitation blocked",
        ),
      ).toBe(false)
      writeStore((state) => ({ ...state, participantSessionAccountId: owner.id }))
      const notice = (await listParticipantNotifications()).find(
        ({ title }) => title === "Team invitation blocked",
      )
      expect(notice?.detail).toContain(`application was ${status}`)
      expect(notice?.detail).not.toContain("Private decision note")
      await expect(createParticipantTeamInvite("event", "other@example.com")).resolves.toBeTruthy()
    },
  )
})
