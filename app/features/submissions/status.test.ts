import { describe, expect, it } from "vitest"

import { getRequirementResults, getSubmissionStatus } from "./status"
import type { Submission } from "./types"

const event = {
  deadlines: { applications: null, submissions: "2025-10-12", judging: null, results: null },
  requirements: [
    { id: "r1", label: "Project description", enabled: true, isCustom: false },
    { id: "r2", label: "Demo link", enabled: true, isCustom: false },
    { id: "r3", label: "Video link", enabled: false, isCustom: false },
    { id: "r4", label: "Pitch deck", enabled: true, isCustom: true },
  ],
}

const submission: Submission = {
  id: "s1",
  eventId: "e",
  teamId: "t",
  projectName: "P",
  trackId: null,
  description: "text",
  links: { demo: "https://a.example", repository: null, video: null, extraFile: null },
  customFields: {},
  submittedAt: null,
  updatedAt: "2025-10-01T00:00:00Z",
}

describe("getSubmissionStatus", () => {
  it("covers all four statuses", () => {
    expect(getSubmissionStatus(undefined, event)).toBe("not_started")
    expect(
      getSubmissionStatus(
        {
          ...submission,
          projectName: "",
          description: "",
          links: { ...submission.links, demo: null },
        },
        event,
      ),
    ).toBe("not_started")
    expect(getSubmissionStatus(submission, event)).toBe("draft")
    expect(getSubmissionStatus({ ...submission, submittedAt: "2025-10-12T16:59:00Z" }, event)).toBe(
      "submitted",
    )
    expect(getSubmissionStatus({ ...submission, submittedAt: "2025-10-12T17:14:00Z" }, event)).toBe(
      "late",
    )
  })

  it("recognizes title-only and custom-only projects", () => {
    const titleOnly = { ...submission, description: "", links: { ...submission.links, demo: null } }
    expect(getSubmissionStatus(titleOnly, event)).toBe("draft")
    expect(
      getSubmissionStatus(
        {
          ...titleOnly,
          projectName: "",
          customFields: { r4: "Pitch deck" },
          submittedAt: "2025-10-12T16:59:00Z",
        },
        event,
      ),
    ).toBe("submitted")
  })
})

describe("getRequirementResults", () => {
  it("maps enabled requirements by label and custom id", () => {
    const results = getRequirementResults(submission, event)
    expect(results.map((result) => [result.label, result.met])).toEqual([
      ["Project description", true],
      ["Demo link", true],
      ["Pitch deck", false],
    ])
  })

  it("marks everything unmet without a submission", () => {
    expect(getRequirementResults(undefined, event).every((result) => !result.met)).toBe(true)
  })
})
