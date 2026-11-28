import { describe, expect, it } from "vitest"

import { getCurrentMilestone, getEventPhase } from "./phase"

const event = {
  publishedAt: "2025-01-01T00:00:00.000Z",
  scoresReleasedAt: null as string | null,
  deadlines: {
    applications: "2025-10-01",
    submissions: "2025-10-12",
    judging: "2025-10-16",
    results: "2025-10-18",
  },
}

describe("getEventPhase", () => {
  it("is draft when unpublished", () => {
    expect(getEventPhase({ ...event, publishedAt: null }, new Date("2025-09-01T00:00:00Z"))).toBe(
      "draft",
    )
  })

  it("is applications_open up to the deadline instant", () => {
    expect(getEventPhase(event, new Date("2025-10-01T16:59:00Z"))).toBe("applications_open")
    expect(getEventPhase(event, new Date("2025-10-01T17:01:00Z"))).toBe("submissions_open")
  })

  it("moves through submissions and judging", () => {
    expect(getEventPhase(event, new Date("2025-10-12T16:59:00Z"))).toBe("submissions_open")
    expect(getEventPhase(event, new Date("2025-10-12T17:01:00Z"))).toBe("judging")
    expect(getEventPhase(event, new Date("2025-10-16T16:59:00Z"))).toBe("judging")
  })

  it("is results_pending then results_announced after judging", () => {
    const after = new Date("2025-10-16T17:01:00Z")
    expect(getEventPhase(event, after)).toBe("results_pending")
    expect(getEventPhase({ ...event, scoresReleasedAt: "2025-10-17T00:00:00Z" }, after)).toBe(
      "results_announced",
    )
  })
})

describe("getCurrentMilestone", () => {
  it("reports the closing deadline of the current phase", () => {
    expect(getCurrentMilestone(event, new Date("2025-10-05T00:00:00Z"))).toEqual({
      label: "Submissions open",
      closesAt: "2025-10-12",
    })
  })

  it("has no closing date once announced", () => {
    const released = { ...event, scoresReleasedAt: "2025-10-17T00:00:00Z" }
    expect(getCurrentMilestone(released, new Date("2025-11-01T00:00:00Z")).closesAt).toBeNull()
  })
})
