import { describe, expect, it } from "vitest"

import { getNextPreviewRole, PREVIEW_TABS, ROLE_OFFERINGS, WORKFLOW_STAGES } from "./content"

describe("getNextPreviewRole", () => {
  it("cycles forward across preview roles and wraps to the start", () => {
    expect(getNextPreviewRole("organizer", 1)).toBe("participant")
    expect(getNextPreviewRole("participant", 1)).toBe("judge")
    expect(getNextPreviewRole("judge", 1)).toBe("organizer")
  })

  it("cycles backward across preview roles and wraps to the end", () => {
    expect(getNextPreviewRole("organizer", -1)).toBe("judge")
    expect(getNextPreviewRole("judge", -1)).toBe("participant")
    expect(getNextPreviewRole("participant", -1)).toBe("organizer")
  })
})

describe("landing content configuration", () => {
  it("defines three preview tabs, three sequential stages, and three role offerings", () => {
    expect(PREVIEW_TABS).toHaveLength(3)
    expect(WORKFLOW_STAGES.map((stage) => stage.step)).toEqual(["01", "02", "03"])
    expect(ROLE_OFFERINGS.map((role) => role.id)).toEqual(["organizer", "participant", "judge"])
  })
})
