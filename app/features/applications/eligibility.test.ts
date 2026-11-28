import { describe, expect, it } from "vitest"

import { getEligibility } from "./eligibility"

const confirmed = { ruleId: "a", label: "A", confirmed: true }

describe("getEligibility", () => {
  it("meets when every rule is confirmed", () => {
    expect(getEligibility({ eligibility: [confirmed, confirmed] })).toBe("meets")
  })

  it("needs review when one rule is unconfirmed", () => {
    expect(getEligibility({ eligibility: [confirmed, { ...confirmed, confirmed: false }] })).toBe(
      "needs_review",
    )
  })
})
