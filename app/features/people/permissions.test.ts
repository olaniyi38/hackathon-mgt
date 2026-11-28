import { describe, expect, it } from "vitest"

import { getRemoveBlockReason, getRoleChangeBlockReason } from "./permissions"
import type { Member } from "./types"

function makeMember(overrides: Partial<Member>): Member {
  return {
    id: "m1",
    name: "Alex",
    email: "alex@example.com",
    role: "organizer",
    status: "active",
    invitedAt: "2025-01-01T00:00:00.000Z",
    joinedAt: "2025-01-01T00:00:00.000Z",
    ...overrides,
  }
}

const alex = makeMember({ id: "alex" })
const priya = makeMember({ id: "priya", name: "Priya" })
const judge = makeMember({ id: "judge", role: "judge" })

describe("getRemoveBlockReason", () => {
  it("blocks removing yourself", () => {
    expect(getRemoveBlockReason(alex, [alex, priya], "alex")).toBe("You can't remove yourself.")
  })

  it("blocks removing the last active organizer", () => {
    expect(getRemoveBlockReason(alex, [alex, judge], "judge")).toBe(
      "A workspace needs at least one active organizer.",
    )
  })

  it("allows removing another member", () => {
    expect(getRemoveBlockReason(priya, [alex, priya, judge], "alex")).toBeNull()
  })
})

describe("getRoleChangeBlockReason", () => {
  it("blocks demoting yourself", () => {
    expect(getRoleChangeBlockReason(alex, [alex, priya], "alex")).toBe(
      "You can't change your own role.",
    )
  })

  it("allows changing a judge's role", () => {
    expect(getRoleChangeBlockReason(judge, [alex, judge], "alex")).toBeNull()
  })
})
