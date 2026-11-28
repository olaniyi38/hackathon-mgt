import { describe, expect, it } from "vitest"

import {
  getReleaseBlockReason,
  getSubmissionResult,
  getWeightedScore,
  rankResults,
} from "./scoring"
import type { JudgeAssignment, Score } from "./types"

const criteria = [
  { id: "c1", maxScore: 10, weight: 40 },
  { id: "c2", maxScore: 10, weight: 35 },
  { id: "c3", maxScore: 10, weight: 25 },
]

const assignment = (id: string, submissionId: string): JudgeAssignment => ({
  id,
  eventId: "e",
  submissionId,
  judgeId: `j-${id}`,
})

const score = (assignmentId: string, status: "draft" | "submitted"): Score => ({
  id: `sc-${assignmentId}`,
  assignmentId,
  criterionScores: { c1: 8, c2: 7, c3: 9 },
  comment: "",
  status,
  updatedAt: "2025-10-01T00:00:00Z",
})

describe("getWeightedScore", () => {
  it("weights 8/7/9 to 79.0", () => {
    expect(getWeightedScore(criteria, { c1: 8, c2: 7, c3: 9 })).toBe(79)
  })

  it("is null when a criterion is missing", () => {
    expect(getWeightedScore(criteria, { c1: 8, c2: 7 })).toBeNull()
  })
})

describe("getSubmissionResult", () => {
  it("averages submitted scores only", () => {
    const assignments = [assignment("a1", "s1"), assignment("a2", "s1")]
    const scores = [score("a1", "submitted"), score("a2", "draft")]
    expect(getSubmissionResult({ id: "s1" }, assignments, scores, criteria)).toEqual({
      average: 79,
      scoredCount: 1,
      assignedCount: 2,
    })
  })
})

describe("getReleaseBlockReason", () => {
  const open = { scoresReleasedAt: null }

  it("covers every blocking reason and the allowed case", () => {
    expect(getReleaseBlockReason({ scoresReleasedAt: "x" }, [], [], [])).toBe(
      "Scores already released.",
    )
    expect(getReleaseBlockReason(open, [], [], [])).toBe("No submissions to release yet.")
    expect(getReleaseBlockReason(open, [{ id: "s1" }], [], [])).toBe(
      "1 submission(s) have no judges assigned.",
    )
    const assignments = [assignment("a1", "s1"), assignment("a2", "s1")]
    expect(
      getReleaseBlockReason(open, [{ id: "s1" }], assignments, [score("a1", "submitted")]),
    ).toBe("1 judge score(s) still outstanding.")
    expect(
      getReleaseBlockReason(open, [{ id: "s1" }], assignments, [
        score("a1", "submitted"),
        score("a2", "submitted"),
      ]),
    ).toBeNull()
  })
})

describe("rankResults", () => {
  it("sorts by average desc, nulls last, then name", () => {
    const rows = [
      { projectName: "B", average: null },
      { projectName: "C", average: 70 },
      { projectName: "A", average: 70 },
      { projectName: "D", average: 90 },
    ]
    expect(rankResults(rows).map((row) => row.projectName)).toEqual(["D", "A", "C", "B"])
  })
})
