import { describe, expect, it } from "vitest"

import {
  canManageWorkspace,
  getRemoveBlockReason,
  getRoleChangeBlockReason,
  getRoleHomePath,
} from "./permissions"
import type { Member } from "./types"

function makeMember(overrides: Partial<Member>): Member {
  return {
    id: "m1",
    name: "Alex",
    email: "alex@example.com",
    role: "admin",
    status: "active",
    invitedAt: "2025-01-01T00:00:00.000Z",
    joinedAt: "2025-01-01T00:00:00.000Z",
    ...overrides,
  }
}

const alex = makeMember({ id: "alex" })
const priya = makeMember({ id: "priya", name: "Priya", role: "organizer" })
const judge = makeMember({ id: "judge", role: "judge" })

describe("getRemoveBlockReason", () => {
  it("blocks removing yourself", () => {
    expect(getRemoveBlockReason(alex, [alex, priya], "alex")).toBe("You can't remove yourself.")
  })

  it("blocks removing the only active administrator", () => {
    expect(getRemoveBlockReason(alex, [alex, judge], "judge")).toBe(
      "A workspace needs at least one active administrator.",
    )
  })

  it("allows removing an organizer when one administrator remains", () => {
    expect(getRemoveBlockReason(priya, [alex, priya], "alex")).toBeNull()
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

  it("blocks changing your own role, whatever the role", () => {
    expect(getRoleChangeBlockReason(priya, [alex, priya], "priya")).toBe(
      "You can't change your own role.",
    )
  })

  it("allows changing an organizer's role", () => {
    expect(getRoleChangeBlockReason(priya, [alex, priya], "alex")).toBeNull()
  })

  it("allows changing a judge's role", () => {
    expect(getRoleChangeBlockReason(judge, [alex, judge], "alex")).toBeNull()
  })
})

describe("canManageWorkspace", () => {
  it("is true only for admin", () => {
    expect(canManageWorkspace("admin")).toBe(true)
    expect(canManageWorkspace("organizer")).toBe(false)
    expect(canManageWorkspace("judge")).toBe(false)
  })
})

describe("getRoleHomePath", () => {
  it("routes admins and organizers to the dashboard and judges to assignments", () => {
    expect(getRoleHomePath("admin")).toBe("/dashboard")
    expect(getRoleHomePath("organizer")).toBe("/dashboard")
    expect(getRoleHomePath("judge")).toBe("/assignments")
  })
})
