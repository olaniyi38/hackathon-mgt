import { describe, expect, it } from "vitest"

import type { Application } from "~/features/applications/types"

import { filterApplications, paginate, parseStatusFilter } from "./filtering"

function makeApplication(id: string, name: string, status: Application["status"]): Application {
  return {
    id,
    eventId: "e1",
    name,
    email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
    appliedAt: "2026-01-01T00:00:00.000Z",
    status,
    answers: [],
    eligibility: [],
    teamId: null,
    history: [],
  }
}

const APPLICATIONS = [
  makeApplication("a1", "Jamie Chen", "pending"),
  makeApplication("a2", "Omar Williams", "approved"),
  makeApplication("a3", "Sofia Martins", "rejected"),
]

describe("filterApplications", () => {
  it("matches on email case-insensitively", () => {
    const result = filterApplications(APPLICATIONS, { search: "OMAR.WILLIAMS@", status: "all" })
    expect(result.map((item) => item.id)).toEqual(["a2"])
  })

  it("matches on name", () => {
    const result = filterApplications(APPLICATIONS, { search: "sofia", status: "all" })
    expect(result.map((item) => item.id)).toEqual(["a3"])
  })

  it("filters by status", () => {
    const result = filterApplications(APPLICATIONS, { search: "", status: "pending" })
    expect(result.map((item) => item.id)).toEqual(["a1"])
  })
})

describe("paginate", () => {
  const items = Array.from({ length: 24 }, (_, index) => index)

  it("returns the remainder on the last page", () => {
    const page = paginate(items, 3, 10)
    expect(page.items).toHaveLength(4)
    expect(page.from).toBe(21)
    expect(page.to).toBe(24)
    expect(page.pageCount).toBe(3)
  })

  it("clamps an out-of-range page", () => {
    expect(paginate(items, 9, 10).page).toBe(3)
  })

  it("handles an empty list", () => {
    const page = paginate([], 1, 10)
    expect(page.pageCount).toBe(1)
    expect(page.from).toBe(0)
  })
})

describe("parseStatusFilter", () => {
  it("falls back to all for unknown values", () => {
    expect(parseStatusFilter("bogus")).toBe("all")
    expect(parseStatusFilter("approved")).toBe("approved")
  })
})
