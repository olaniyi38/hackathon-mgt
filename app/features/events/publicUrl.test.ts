import { describe, expect, it } from "vitest"

import { getPublicEventUrl } from "./publicUrl"

describe("getPublicEventUrl", () => {
  it("joins host, company slug and event slug", () => {
    expect(getPublicEventUrl({ slug: "northstar" }, { slug: "ai-customer-care" })).toBe(
      "hackathonhub.com/northstar/ai-customer-care",
    )
  })
})
