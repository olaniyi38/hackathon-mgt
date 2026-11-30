import { describe, expect, it } from "vitest"

import type { Application } from "~/features/applications/types"
import type { JudgeAssignment } from "~/features/judging/types"
import type { Submission } from "~/features/submissions/types"
import type { Team } from "~/features/teams/types"

import { createEmptyEvent } from "./defaults"
import {
  YOUR_EVENTS_LIMIT,
  buildOrganizerDashboard,
  formatDaysLeft,
  formatSubmissionsDue,
} from "./organizerDashboard"
import type { HackathonEvent } from "./types"

const now = new Date("2025-10-09T08:00:00Z")
const LATE_DEADLINES = {
  applications: "2025-09-01",
  submissions: "2025-12-01",
  judging: "2025-12-10",
  results: "2025-12-20",
}

const makeEvent = (id: string, overrides: Partial<HackathonEvent> = {}): HackathonEvent => ({
  ...createEmptyEvent("#000000", now),
  id,
  name: id,
  publishedAt: "2025-01-01T00:00:00Z",
  startDate: "2025-10-01",
  endDate: "2025-12-30",
  minTeamSize: 2,
  deadlines: LATE_DEADLINES,
  ...overrides,
})

const makeApplication = (eventId: string, index: number, status: "pending" | "approved") =>
  ({
    id: `${eventId}-a${index}`,
    eventId,
    name: "N",
    email: "n@example.com",
    appliedAt: now.toISOString(),
    status,
    answers: [],
    eligibility: [],
    teamId: null,
    history: [],
  }) as Application

const makeTeam = (eventId: string, id: string): Team => ({
  id,
  eventId,
  name: id,
  members: [{ applicationId: `${id}-a`, role: "owner", status: "joined" }],
})

const makeSubmission = (eventId: string, id: string, submitted: boolean): Submission =>
  ({
    id,
    eventId,
    teamId: `team-${id}`,
    projectName: "Project",
    trackId: null,
    description: "Something built",
    links: {},
    customFields: {},
    submittedAt: submitted ? "2025-10-08T00:00:00Z" : null,
    updatedAt: now.toISOString(),
  }) as Submission

const empty = {
  events: [] as HackathonEvent[],
  applications: [] as Application[],
  teams: [] as Team[],
  submissions: [] as Submission[],
  assignments: [] as JudgeAssignment[],
  now,
}

describe("buildOrganizerDashboard", () => {
  it("counts open events and excludes completed ones", () => {
    const done = makeEvent("done", { startDate: "2025-01-01", endDate: "2025-01-05" })
    const draft = makeEvent("draft", { publishedAt: null })
    const result = buildOrganizerDashboard({ ...empty, events: [makeEvent("live"), draft, done] })
    expect(result.stats.events).toBe(2)
  })

  it("sums pending applications across live events only (drafts excluded)", () => {
    const first = makeEvent("one")
    const second = makeEvent("two")
    const draft = makeEvent("draft", { publishedAt: null })
    const applications = [
      makeApplication("one", 1, "pending"),
      makeApplication("two", 1, "pending"),
      makeApplication("two", 2, "pending"),
      makeApplication("two", 3, "approved"),
      makeApplication("draft", 1, "pending"),
    ]
    const result = buildOrganizerDashboard({
      ...empty,
      events: [first, second, draft],
      applications,
    })
    expect(result.stats.applicantsWaiting).toBe(3)
    expect(result.attention[0].text).toBe("3 applications waiting for review")
  })

  it("counts incomplete teams", () => {
    const result = buildOrganizerDashboard({
      ...empty,
      events: [makeEvent("one")],
      teams: [makeTeam("one", "t1"), makeTeam("one", "t2")],
    })
    expect(result.stats.teamsIncomplete).toBe(2)
  })

  it("picks the nearest future submissions deadline and returns null when none", () => {
    const far = makeEvent("far")
    const near = makeEvent("near", { deadlines: { ...LATE_DEADLINES, submissions: "2025-10-12" } })
    const past = makeEvent("past", { deadlines: { ...LATE_DEADLINES, submissions: "2025-10-01" } })
    const result = buildOrganizerDashboard({ ...empty, events: [far, near, past] })
    expect(result.stats.submissionsDueDays).toBe(3)
    const closed = buildOrganizerDashboard({ ...empty, events: [past] })
    expect(closed.stats.submissionsDueDays).toBeNull()
  })

  it("orders attention items applications, teams, submissions, unassigned and hides zero counts", () => {
    const event = makeEvent("one", { deadlines: { ...LATE_DEADLINES, submissions: "2025-10-12" } })
    const full = buildOrganizerDashboard({
      ...empty,
      events: [event],
      applications: [makeApplication("one", 1, "pending")],
      teams: [makeTeam("one", "t1")],
      submissions: [makeSubmission("one", "s1", true)],
    })
    expect(full.attention.map((item) => item.kind)).toEqual([
      "applications",
      "teams",
      "submissions",
      "unassigned",
    ])
    const quiet = buildOrganizerDashboard({ ...empty, events: [makeEvent("one")] })
    expect(quiet.attention).toEqual([])
  })

  it("links each item to the busiest event", () => {
    const first = makeEvent("first")
    const second = makeEvent("second")
    const near = makeEvent("near", { deadlines: { ...LATE_DEADLINES, submissions: "2025-10-12" } })
    const result = buildOrganizerDashboard({
      ...empty,
      events: [first, second, near],
      applications: [
        makeApplication("first", 1, "pending"),
        makeApplication("second", 1, "pending"),
        makeApplication("second", 2, "pending"),
      ],
      teams: [makeTeam("first", "t1")],
    })
    const links = result.attention.map((item) => item.to)
    expect(links).toEqual([
      "/events/second/applicants?status=pending",
      "/events/first/teams?status=incomplete",
      "/events/near/submissions",
    ])
  })

  it("counts submitted submissions without assignments as unassigned", () => {
    const assignments: JudgeAssignment[] = [
      { id: "x", eventId: "one", submissionId: "s2", judgeId: "j" },
    ]
    const result = buildOrganizerDashboard({
      ...empty,
      events: [makeEvent("one")],
      submissions: [
        makeSubmission("one", "s1", true),
        makeSubmission("one", "s2", true),
        makeSubmission("one", "s3", false),
      ],
      assignments,
    })
    const unassigned = result.attention.find((item) => item.kind === "unassigned")
    expect(unassigned?.text).toBe("1 submission not yet assigned to judges")
    expect(unassigned?.to).toBe("/events/one/judging")
  })

  it("limits and orders yourEvents", () => {
    const dated = Array.from({ length: YOUR_EVENTS_LIMIT + 1 }, (_, index) =>
      makeEvent(`e${index}`, { startDate: `2025-10-0${index + 1}` }),
    )
    const undated = makeEvent("undated", { publishedAt: null, startDate: null, endDate: null })
    const result = buildOrganizerDashboard({ ...empty, events: [undated, ...dated] })
    expect(result.yourEvents).toHaveLength(YOUR_EVENTS_LIMIT)
    expect(result.yourEvents[0].id).toBe("e5")
    const small = buildOrganizerDashboard({ ...empty, events: [undated, dated[0]] })
    expect(small.yourEvents.map((event) => event.id)).toEqual(["e0", "undated"])
  })
})

describe("formatDaysLeft", () => {
  it("words 0, 1 and N", () => {
    expect(formatDaysLeft(0)).toBe("today")
    expect(formatDaysLeft(1)).toBe("in 1 day")
    expect(formatDaysLeft(4)).toBe("in 4 days")
  })
})

describe("formatSubmissionsDue", () => {
  it("words null, 0, 1 and N", () => {
    expect(formatSubmissionsDue(null)).toBe("None")
    expect(formatSubmissionsDue(0)).toBe("Today")
    expect(formatSubmissionsDue(1)).toBe("1 day")
    expect(formatSubmissionsDue(3)).toBe("3 days")
  })
})
