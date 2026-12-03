import { describe, expect, it } from "vitest"
import { createEmptyEvent } from "~/features/events/defaults"
import type { ParticipantDraft } from "~/features/participant/types"
import { validateApplication } from "./validation"

const profile = {
  firstName: "Ada",
  lastName: "Doe",
  phone: "123",
  dateOfBirth: "2000-01-01",
  gender: "Female",
  address: "Lagos",
  occupation: "Engineer",
  fieldOfStudy: "Computing",
  degree: "BSc",
  experience: "2",
  preferredLanguage: "TypeScript",
}

describe("participant application validation", () => {
  it("requires configured answers, eligibility and identity while accepting a complete application", () => {
    const event = createEmptyEvent("", new Date())
    event.questions = [{ id: "question", text: "Why?", required: true }]
    event.eligibility = [{ id: "rule", label: "Eligible", enabled: true, isCustom: false }]
    event.identityVerification = true
    const draft: ParticipantDraft = {
      accountId: "account",
      eventId: event.id,
      profile,
      answers: {},
      eligibility: {},
    }
    expect(validateApplication(draft, event, false)).toMatchObject({
      question: expect.any(String),
      rule: expect.any(String),
      identity: expect.any(String),
    })
    draft.answers.question = "To build"
    draft.eligibility.rule = true
    expect(validateApplication(draft, event, true)).toEqual({})
  })
})
