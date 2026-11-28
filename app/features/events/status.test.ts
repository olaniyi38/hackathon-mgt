import { describe, expect, it } from "vitest"

import { getEventStatus } from "./status"

const event = {
  publishedAt: "2025-01-01T00:00:00.000Z",
  startDate: "2025-06-10",
  endDate: "2025-07-10",
}

describe("getEventStatus", () => {
  it("is draft when unpublished", () => {
    expect(getEventStatus({ ...event, publishedAt: null }, new Date(2025, 5, 15))).toBe("draft")
  })

  it("is published before the start date", () => {
    expect(getEventStatus(event, new Date(2025, 5, 1))).toBe("published")
  })

  it("is ongoing between start and end", () => {
    expect(getEventStatus(event, new Date(2025, 5, 20))).toBe("ongoing")
  })

  it("counts the end day as ongoing", () => {
    expect(getEventStatus(event, new Date(2025, 6, 10, 23, 30))).toBe("ongoing")
  })

  it("is completed after the end date", () => {
    expect(getEventStatus(event, new Date(2025, 6, 11))).toBe("completed")
  })
})
