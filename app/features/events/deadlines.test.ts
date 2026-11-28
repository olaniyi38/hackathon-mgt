import { describe, expect, it } from "vitest"

import {
  formatCountdown,
  formatDeadline,
  formatDeadlineShort,
  getCountdownParts,
  getDeadlineInstant,
} from "./deadlines"

describe("deadlines", () => {
  it("closes at 17:00 UTC", () => {
    expect(getDeadlineInstant("2025-10-12").toISOString()).toBe("2025-10-12T17:00:00.000Z")
  })

  it("formats long and short deadlines", () => {
    expect(formatDeadline("2025-10-12")).toBe("Oct 12, 2025 at 5:00 PM UTC")
    expect(formatDeadlineShort("2025-10-12")).toBe("Oct 12 at 5:00 PM UTC")
  })

  it("splits and formats a countdown", () => {
    const target = new Date("2025-10-12T17:00:00.000Z")
    const now = new Date("2025-10-09T08:36:00.000Z")
    const parts = getCountdownParts(target, now)
    expect(parts).toEqual({ days: 3, hours: 8, minutes: 24, isPast: false })
    expect(formatCountdown(parts)).toBe("03 : 08 : 24")
  })

  it("flags a past target", () => {
    const target = new Date("2025-10-12T17:00:00.000Z")
    const parts = getCountdownParts(target, new Date("2025-10-13T00:00:00.000Z"))
    expect(parts.isPast).toBe(true)
  })
})
