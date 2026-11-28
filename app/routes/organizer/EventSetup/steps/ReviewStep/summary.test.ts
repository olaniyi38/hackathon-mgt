import { describe, expect, it } from "vitest"

import { createEmptyEvent } from "~/features/events/defaults"
import type { HackathonEvent } from "~/features/events/types"
import type { Member } from "~/features/people/types"

import { getSetupSummary } from "./summary"

function makeMember(id: string): Member {
  return {
    id,
    name: id,
    email: `${id}@example.com`,
    role: "judge",
    status: "active",
    invitedAt: "2025-01-01T00:00:00.000Z",
    joinedAt: null,
  }
}

function makeEvent(overrides: Partial<HackathonEvent>): HackathonEvent {
  return { ...createEmptyEvent("#1A4CDB", new Date("2025-01-01T00:00:00.000Z")), ...overrides }
}

function getSummary(rows: ReturnType<typeof getSetupSummary>, stepId: string): string {
  return rows.find((row) => row.stepId === stepId)?.summary ?? ""
}

describe("getSetupSummary", () => {
  it("describes teams, modules and counts", () => {
    const event = makeEvent({
      name: "AI Hack",
      startDate: "2025-09-16",
      endDate: "2025-10-18",
      manualReview: true,
      allowTeams: true,
      maxTeamSize: 4,
      identityVerification: true,
      developerDocs: { enabled: true, docUrl: "", credentialInstructions: "" },
      requirements: [
        { id: "r1", label: "Demo", enabled: true, isCustom: false },
        { id: "r2", label: "Repo", enabled: false, isCustom: false },
      ],
      criteria: [{ id: "c1", name: "A", description: "", maxScore: 10, weight: 100 }],
      judgeIds: ["maya", "gone"],
    })
    const rows = getSetupSummary(event, [makeMember("maya")])

    expect(getSummary(rows, "details")).toBe("AI Hack · Sep 16 – Oct 18, 2025")
    expect(getSummary(rows, "participation")).toBe("Manual review · Teams of up to 4")
    expect(getSummary(rows, "modules")).toBe(
      "Developer documentation enabled, Identity verification enabled",
    )
    expect(getSummary(rows, "submissions")).toBe("1 required item · 1 criterion · 1 judge")
  })

  it("handles individual participation and no modules", () => {
    const event = makeEvent({
      manualReview: false,
      allowTeams: false,
      identityVerification: false,
      developerDocs: { enabled: false, docUrl: "", credentialInstructions: "" },
      judgeIds: [],
    })
    const rows = getSetupSummary(event, [])

    expect(getSummary(rows, "participation")).toBe("Automatic approval · Individual participation")
    expect(getSummary(rows, "modules")).toBe("No optional modules")
    expect(getSummary(rows, "submissions")).toContain("0 judges")
  })
})
