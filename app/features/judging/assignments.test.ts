import { describe, expect, it } from "vitest"

import {
  getAssignmentActionLabel,
  getAssignmentStatus,
  getJudgeProgress,
  isJudgingClosed,
  validateScoreInput,
} from "./assignments"

const criteria = [
  { id: "c1", maxScore: 10 },
  { id: "c2", maxScore: 5 },
]

describe("getAssignmentStatus", () => {
  it("maps no score, draft and submitted", () => {
    expect(getAssignmentStatus(null)).toBe("not_started")
    expect(getAssignmentStatus({ status: "draft" })).toBe("in_progress")
    expect(getAssignmentStatus({ status: "submitted" })).toBe("scored")
  })
})

describe("getAssignmentActionLabel", () => {
  it("labels each status", () => {
    expect(getAssignmentActionLabel("not_started", false)).toBe("Start scoring")
    expect(getAssignmentActionLabel("in_progress", false)).toBe("Continue scoring")
    expect(getAssignmentActionLabel("scored", false)).toBe("Review / edit scores")
  })

  it("always reads View scores when closed", () => {
    expect(getAssignmentActionLabel("not_started", true)).toBe("View scores")
    expect(getAssignmentActionLabel("scored", true)).toBe("View scores")
  })
})

describe("isJudgingClosed", () => {
  const event = { deadlines: { judging: "2026-12-04" }, scoresReleasedAt: null }
  const deadline = new Date("2026-12-04T17:00:00.000Z").getTime()

  it("is open up to and including the 17:00 UTC boundary", () => {
    expect(isJudgingClosed(event as never, new Date(deadline))).toBe(false)
    expect(isJudgingClosed(event as never, new Date(deadline - 1))).toBe(false)
  })

  it("is closed just after the boundary", () => {
    expect(isJudgingClosed(event as never, new Date(deadline + 1))).toBe(true)
  })

  it("is closed once scores are released", () => {
    const released = { ...event, scoresReleasedAt: "2026-12-01T00:00:00Z" }
    expect(isJudgingClosed(released as never, new Date("2026-11-01T00:00:00Z"))).toBe(true)
  })

  it("is open without a judging deadline", () => {
    const noDeadline = { deadlines: { judging: null }, scoresReleasedAt: null }
    expect(isJudgingClosed(noDeadline as never, new Date())).toBe(false)
  })
})

describe("validateScoreInput", () => {
  it("flags missing scores", () => {
    expect(validateScoreInput(criteria, { c1: 5 })).toEqual({ c2: "Score this criterion." })
  })

  it("flags out-of-range and fractional scores", () => {
    expect(validateScoreInput(criteria, { c1: 11, c2: 2.5 })).toEqual({
      c1: "Enter a whole number from 0 to 10.",
      c2: "Enter a whole number from 0 to 5.",
    })
  })

  it("accepts boundaries", () => {
    expect(validateScoreInput(criteria, { c1: 0, c2: 5 })).toEqual({})
  })
})

describe("getJudgeProgress", () => {
  it("counts only submitted scores", () => {
    const scores = [{ status: "submitted" as const }, { status: "draft" as const }, null]
    expect(getJudgeProgress(scores)).toEqual({ scored: 1, total: 3 })
  })
})
