import { describe, expect, it } from "vitest"

import { validateCompany } from "./validation"

const VALID = {
  name: "Identiko",
  slug: "identiko",
  supportEmail: "help@identiko.com",
  brandColor: "#1A4CDB",
}

describe("validateCompany", () => {
  it("passes valid values", () => {
    expect(validateCompany(VALID)).toEqual({})
  })

  it("requires every field", () => {
    const errors = validateCompany({ name: "", slug: "", supportEmail: "", brandColor: "" })
    expect(Object.keys(errors)).toHaveLength(4)
  })

  it("rejects an over-long name", () => {
    expect(validateCompany({ ...VALID, name: "a".repeat(61) }).name).toBeDefined()
  })

  it("rejects slugs with uppercase or spaces", () => {
    expect(validateCompany({ ...VALID, slug: "My Co" }).slug).toBe(
      "Use lowercase letters, numbers and hyphens.",
    )
  })

  it("rejects a malformed email and colour", () => {
    const errors = validateCompany({ ...VALID, supportEmail: "nope", brandColor: "blue" })
    expect(errors.supportEmail).toBeDefined()
    expect(errors.brandColor).toBeDefined()
  })
})
