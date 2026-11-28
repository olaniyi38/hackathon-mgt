import { describe, expect, it } from "vitest"

import { slugify } from "./slug"

describe("slugify", () => {
  it("lowercases and hyphenates words", () => {
    expect(slugify("AI for Customer Care")).toBe("ai-for-customer-care")
  })

  it("trims leading and trailing symbols", () => {
    expect(slugify("  --Hello, World!!  ")).toBe("hello-world")
  })

  it("limits the length to 60 characters", () => {
    expect(slugify("a".repeat(100)).length).toBe(60)
  })
})
