import { afterEach, describe, expect, it, vi } from "vitest"
import { readStore, resetStore, STORE_KEY, writeStore } from "./store"

afterEach(() => {
  vi.unstubAllGlobals()
  resetStore()
})

describe("mock store browser persistence", () => {
  it("reads the latest workspace before saving, so a stale tab cannot restore a signed-out session", () => {
    const entries = new Map<string, string>()
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => entries.set(key, value),
      removeItem: (key: string) => entries.delete(key),
    })
    resetStore()
    const signedIn = writeStore((state) => ({ ...state, participantSessionAccountId: "demo" }))
    entries.set(STORE_KEY, JSON.stringify({ ...signedIn, participantSessionAccountId: null }))

    const saved = writeStore((state) => ({ ...state, participantJoinCodes: { example: "ABC" } }))

    expect(saved.participantSessionAccountId).toBeNull()
    expect(readStore().participantJoinCodes.example).toBe("ABC")
  })
})
