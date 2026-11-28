import { describe, expect, it } from "vitest"

import { getSaveStatusLabel } from "./saveStatus"

const NOW = new Date("2026-01-01T12:00:00Z")

describe("getSaveStatusLabel", () => {
  it("shows saving and error states first", () => {
    expect(getSaveStatusLabel("saving", NOW, NOW)).toBe("Saving…")
    expect(getSaveStatusLabel("error", NOW, NOW)).toContain("Retrying")
  })

  it("shows just now under ten seconds", () => {
    expect(getSaveStatusLabel("saved", new Date("2026-01-01T11:59:55Z"), NOW)).toBe(
      "Draft saved · just now",
    )
  })

  it("shows a relative time otherwise", () => {
    expect(getSaveStatusLabel("saved", new Date("2026-01-01T11:58:00Z"), NOW)).toBe(
      "Draft saved · 2 minutes ago",
    )
  })

  it("handles a draft that was never saved", () => {
    expect(getSaveStatusLabel("idle", null, NOW)).toBe("Not saved yet")
  })
})
