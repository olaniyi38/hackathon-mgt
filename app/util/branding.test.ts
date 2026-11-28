import { describe, expect, it } from "vitest"

import { isHexColor, LOGO_MAX_BYTES, LOGO_TOO_LARGE_MESSAGE, validateLogoFile } from "./branding"

describe("isHexColor", () => {
  it("accepts six digit hex colours", () => {
    expect(isHexColor("#1A4CDB")).toBe(true)
    expect(isHexColor("#1a4cdb")).toBe(true)
  })

  it("rejects other shapes", () => {
    expect(isHexColor("1A4CDB")).toBe(false)
    expect(isHexColor("#FFF")).toBe(false)
    expect(isHexColor("#GGGGGG")).toBe(false)
  })
})

describe("validateLogoFile", () => {
  it("accepts a small png", () => {
    expect(validateLogoFile(new File(["x"], "a.png", { type: "image/png" }))).toBe("")
  })

  it("rejects files over 1 MB", () => {
    const big = new File([new Uint8Array(LOGO_MAX_BYTES + 1)], "a.png", { type: "image/png" })
    expect(validateLogoFile(big)).toBe(LOGO_TOO_LARGE_MESSAGE)
  })

  it("rejects other types", () => {
    expect(validateLogoFile(new File(["x"], "a.gif", { type: "image/gif" }))).not.toBe("")
  })
})
