import { describe, expect, it } from "vitest"

import type { Submission } from "~/features/submissions/types"

import { getTeamAttentionReason, getTeamStatus } from "./status"
import type { Team } from "./types"

const event = {
  minTeamSize: 2,
  deadlines: { applications: null, submissions: "2025-10-12", judging: null, results: null },
  requirements: [{ id: "r1", label: "Demo link", enabled: true, isCustom: false }],
}

const member = (id: string, status: "joined" | "invited" = "joined") => ({
  applicationId: id,
  role: "member" as const,
  status,
})

const team: Team = { id: "t", eventId: "e", name: "T", members: [member("a"), member("b")] }

const submission: Submission = {
  id: "s",
  eventId: "e",
  teamId: "t",
  projectName: "P",
  trackId: null,
  description: "d",
  links: { demo: "https://x.example", repository: null, video: null, extraFile: null },
  customFields: {},
  submittedAt: "2025-10-10T00:00:00Z",
  updatedAt: "2025-10-10T00:00:00Z",
}

const beforeDeadline = new Date("2025-10-05T00:00:00Z")
const afterDeadline = new Date("2025-10-13T00:00:00Z")

describe("team status", () => {
  it("is incomplete below the minimum and ignores pending invites", () => {
    const small: Team = { ...team, members: [member("a"), member("b", "invited")] }
    expect(getTeamStatus(small, event, undefined, beforeDeadline)).toBe("incomplete")
    expect(getTeamAttentionReason(small, event, undefined, beforeDeadline)).toBe(
      "Team has 1 member; the event minimum is 2.",
    )
  })

  it("needs attention when the submission is late", () => {
    const late = { ...submission, submittedAt: "2025-10-12T17:14:00Z" }
    expect(getTeamStatus(team, event, late, afterDeadline)).toBe("needs_attention")
    expect(getTeamAttentionReason(team, event, late, afterDeadline)).toBe("Submission was late.")
  })

  it("needs attention for missing items after the deadline", () => {
    const missing = { ...submission, links: { ...submission.links, demo: null } }
    expect(getTeamAttentionReason(team, event, missing, afterDeadline)).toBe(
      "Submission is missing 1 required item.",
    )
  })

  it("is complete otherwise", () => {
    expect(getTeamStatus(team, event, undefined, beforeDeadline)).toBe("complete")
    expect(getTeamStatus(team, event, submission, afterDeadline)).toBe("complete")
    expect(getTeamAttentionReason(team, event, submission, afterDeadline)).toBeNull()
  })
})
