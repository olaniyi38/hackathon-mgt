import { describe, expect, it } from "vitest"

import {
  canPublish,
  getPublishChecklist,
  getSetupStepStates,
  validateDetails,
  validateModules,
  validateParticipation,
  validateSubmissions,
} from "./setupValidation"
import type { HackathonEvent } from "./types"

function makeEvent(overrides: Partial<HackathonEvent> = {}): HackathonEvent {
  return {
    id: "e1",
    slug: "",
    name: "AI for Customer Care",
    description: "Build practical AI tools.",
    startDate: "2025-09-16",
    endDate: "2025-10-18",
    format: "online",
    deadlines: {
      applications: "2025-09-12",
      submissions: "2025-10-10",
      judging: "2025-10-15",
      results: "2025-10-18",
    },
    tracks: [{ id: "t1", name: "Agent assistance", description: "" }],
    logoDataUrl: null,
    brandColor: "#1A4CDB",
    questions: [{ id: "q1", text: "What would you like to build?", required: true }],
    eligibility: [],
    manualReview: true,
    allowTeams: true,
    minTeamSize: 2,
    maxTeamSize: 4,
    participantInvitations: false,
    identityVerification: false,
    developerDocs: { enabled: false, docUrl: "", credentialInstructions: "" },
    requirements: [{ id: "r1", label: "Demo link", enabled: true, isCustom: false }],
    criteria: [
      { id: "c1", name: "Impact", description: "", maxScore: 10, weight: 40 },
      { id: "c2", name: "Execution", description: "", maxScore: 10, weight: 35 },
      { id: "c3", name: "Originality", description: "", maxScore: 10, weight: 25 },
    ],
    judgeIds: ["maya"],
    visitedSteps: ["details"],
    lastStep: "details",
    publishedAt: null,
    scoresReleasedAt: null,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
    ...overrides,
  }
}

describe("validators", () => {
  it("accepts a valid event", () => {
    const event = makeEvent()
    expect(validateDetails(event)).toEqual({})
    expect(validateParticipation(event)).toEqual({})
    expect(validateModules(event)).toEqual({})
    expect(validateSubmissions(event)).toEqual({})
    expect(canPublish(event)).toBe(true)
  })

  it("requires a name", () => {
    expect(validateDetails(makeEvent({ name: " " })).name).toBeTruthy()
  })

  it("rejects deadlines out of order", () => {
    const event = makeEvent({
      deadlines: {
        applications: "2025-09-12",
        submissions: "2025-10-10",
        judging: "2025-10-05",
        results: "2025-10-18",
      },
    })
    expect(validateDetails(event).judging).toBeTruthy()
  })

  it("rejects weights that do not total 100", () => {
    const event = makeEvent()
    event.criteria[0].weight = 35
    expect(validateSubmissions(event).weights).toBeTruthy()
  })

  it("requires an https docs link when docs are enabled", () => {
    const event = makeEvent({
      developerDocs: { enabled: true, docUrl: "http://x.com", credentialInstructions: "" },
    })
    expect(validateModules(event).docUrl).toBeTruthy()
  })
})

describe("publish checklist", () => {
  it("flags missing judges and blocks publishing", () => {
    const event = makeEvent({ judgeIds: [] })
    const judgeItem = getPublishChecklist(event).find((item) => item.id === "judges")
    expect(judgeItem?.done).toBe(false)
    expect(canPublish(event)).toBe(false)
  })
})

describe("getSetupStepStates", () => {
  it("marks the current step in progress and unvisited steps not started", () => {
    const states = getSetupStepStates(makeEvent(), "details")
    expect(states.details).toBe("in_progress")
    expect(states.participation).toBe("not_started")
  })

  it("marks visited valid steps complete", () => {
    const states = getSetupStepStates(
      makeEvent({ visitedSteps: ["details", "participation"] }),
      "modules",
    )
    expect(states.details).toBe("complete")
    expect(states.participation).toBe("complete")
  })

  it("shows review with errors when blocked", () => {
    const event = makeEvent({ judgeIds: [], visitedSteps: ["details", "review"] })
    expect(getSetupStepStates(event, "review").review).toBe("has_errors")
  })

  it("shows review in progress when ready", () => {
    const event = makeEvent({ visitedSteps: ["details", "review"] })
    expect(getSetupStepStates(event, "review").review).toBe("in_progress")
  })
})
