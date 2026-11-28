import { describe, expect, it } from "vitest"

import type { Application } from "~/features/applications/types"
import type { Team } from "~/features/teams/types"

import { getAttentionItems } from "./attention"
import { createEmptyEvent } from "./defaults"

const now = new Date("2025-10-09T08:00:00Z")

const event = {
  ...createEmptyEvent("#000000", now),
  publishedAt: "2025-01-01T00:00:00Z",
  minTeamSize: 2,
  deadlines: {
    applications: "2025-09-01",
    submissions: "2025-10-12",
    judging: "2025-10-30",
    results: "2025-11-01",
  },
}

const application = (status: "pending" | "approved"): Application => ({
  id: status,
  eventId: event.id,
  name: "N",
  email: "n@example.com",
  appliedAt: now.toISOString(),
  status,
  answers: [],
  eligibility: [],
  teamId: null,
  history: [],
})

const smallTeam: Team = {
  id: "t",
  eventId: event.id,
  name: "T",
  members: [{ applicationId: "a", role: "owner", status: "joined" }],
}

describe("getAttentionItems", () => {
  it("lists pending applications, the nearby deadline and incomplete teams in order", () => {
    const items = getAttentionItems(
      event,
      [application("pending"), application("pending"), application("approved")],
      [smallTeam],
      [],
      now,
    )
    expect(items.map((item) => item.text)).toEqual([
      "2 applications waiting for review",
      "Submission deadline in 3 days",
      "1 team has missing members",
    ])
    expect(items[1].actionLabel).toBe("View submissions")
    expect(items[0].to).toBe("applicants?status=pending")
  })

  it("is empty when nothing needs attention", () => {
    const quiet = { ...event, deadlines: { ...event.deadlines, submissions: "2025-12-01" } }
    expect(getAttentionItems(quiet, [application("approved")], [], [], now)).toEqual([])
  })
})
