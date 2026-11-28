import { addDays, format } from "date-fns"

import {
  createDefaultEligibility,
  createDefaultQuestions,
  createDefaultRequirements,
  createEmptyEvent,
} from "~/features/events/defaults"
import type { HackathonEvent, JudgingCriterion } from "~/features/events/types"
import type { Member } from "~/features/people/types"

import type { ApplicationRecord, ApplicationStatus, Company, StoreState } from "./types"

export const STORE_VERSION = 1

const ISO_DAY_FORMAT = "yyyy-MM-dd"
const COMPANY_EMAIL_DOMAIN = "northstarlabs.com"
const MAYA_ID = "member-maya"
const ALEX_ID = "member-alex"

const SEED_COMPANY: Company = {
  id: "company-northstar",
  name: "Northstar Labs",
  slug: "northstar",
  logoDataUrl: null,
  brandColor: "#1A4CDB",
  supportEmail: `hackathons@${COMPANY_EMAIL_DOMAIN}`,
}

const SEED_CRITERIA: Omit<JudgingCriterion, "id">[] = [
  { name: "Impact", description: "How valuable is the solution?", maxScore: 10, weight: 40 },
  { name: "Execution", description: "How well is it built?", maxScore: 10, weight: 35 },
  { name: "Originality", description: "How novel is the approach?", maxScore: 10, weight: 25 },
]

const SEED_APPLICANT_NAMES = [
  "Ava Chen",
  "Liam Patel",
  "Noah Garcia",
  "Emma Rossi",
  "Oliver Novak",
  "Sofia Haddad",
  "Lucas Meyer",
  "Mia Tanaka",
  "Ethan Brooks",
  "Zara Ahmed",
  "Leo Fischer",
  "Nora Silva",
]

/**
 * Formats a day offset from now as an ISO day string.
 * @param now - Reference moment.
 * @param offsetDays - Days to add (negative for the past).
 * @return `yyyy-MM-dd` string.
 */
function dayOffset(now: Date, offsetDays: number): string {
  return format(addDays(now, offsetDays), ISO_DAY_FORMAT)
}

/**
 * Builds a member with an email derived from the first name.
 * @param id - Member id.
 * @param name - Full name.
 * @param fields - Role, status and dates.
 * @return Member record.
 */
function seedMember(
  id: string,
  name: string,
  fields: Pick<Member, "role" | "status" | "invitedAt" | "joinedAt">,
): Member {
  const firstName = name.split(" ")[0].toLowerCase()
  return { id, name, email: `${firstName}@${COMPANY_EMAIL_DOMAIN}`, ...fields }
}

/**
 * Builds the seeded workspace members.
 * @param now - Reference moment.
 * @return Six members.
 */
function createSeedMembers(now: Date): Member[] {
  const iso = (offsetDays: number) => addDays(now, offsetDays).toISOString()

  return [
    seedMember(ALEX_ID, "Alex Morgan", {
      role: "organizer",
      status: "active",
      invitedAt: iso(-200),
      joinedAt: iso(-199),
    }),
    seedMember("member-priya", "Priya Shah", {
      role: "organizer",
      status: "active",
      invitedAt: iso(-4),
      joinedAt: iso(-3),
    }),
    seedMember("member-jordan", "Jordan Lee", {
      role: "organizer",
      status: "invited",
      invitedAt: iso(-1),
      joinedAt: null,
    }),
    seedMember(MAYA_ID, "Maya Thompson", {
      role: "judge",
      status: "active",
      invitedAt: iso(-60),
      joinedAt: iso(-59),
    }),
    seedMember("member-daniel", "Daniel Kim", {
      role: "judge",
      status: "invited",
      invitedAt: iso(-2),
      joinedAt: null,
    }),
    seedMember("member-sam", "Sam Okafor", {
      role: "judge",
      status: "active",
      invitedAt: iso(-90),
      joinedAt: iso(-89),
    }),
  ]
}

interface SeedEventInput {
  id: string
  name: string
  description: string
  start: number
  end: number
  updatedOffset: number
  published: boolean
  slug: string
}

/**
 * Builds a fully valid seeded event.
 * @param input - Name, dates and state of the event.
 * @param now - Reference moment.
 * @return Event record.
 */
function seedEvent(input: SeedEventInput, now: Date): HackathonEvent {
  const base = createEmptyEvent(SEED_COMPANY.brandColor, now)
  const updatedAt = addDays(now, input.updatedOffset).toISOString()

  return {
    ...base,
    id: input.id,
    slug: input.published ? input.slug : "",
    name: input.name,
    description: input.description,
    startDate: dayOffset(now, input.start),
    endDate: dayOffset(now, input.end),
    deadlines: {
      applications: dayOffset(now, input.start - 3),
      submissions: dayOffset(now, input.end - 5),
      judging: dayOffset(now, input.end - 2),
      results: dayOffset(now, input.end),
    },
    tracks: [
      { id: `${input.id}-track-1`, name: "Agent assistance", description: "" },
      { id: `${input.id}-track-2`, name: "Customer insights", description: "" },
    ],
    questions: createDefaultQuestions(),
    eligibility: createDefaultEligibility(),
    requirements: createDefaultRequirements(),
    criteria: SEED_CRITERIA.map((criterion, index) => ({
      ...criterion,
      id: `${input.id}-criterion-${index + 1}`,
    })),
    judgeIds: [MAYA_ID],
    visitedSteps: ["details", "participation", "modules", "submissions", "review"],
    lastStep: "review",
    publishedAt: input.published ? addDays(now, input.updatedOffset - 7).toISOString() : null,
    createdAt: addDays(now, input.updatedOffset - 14).toISOString(),
    updatedAt,
  }
}

/**
 * Builds the seeded events, one per status.
 * @param now - Reference moment.
 * @return Four events with dates relative to `now`.
 */
function createSeedEvents(now: Date): HackathonEvent[] {
  const draft = createEmptyEvent(SEED_COMPANY.brandColor, now)
  const seededDraft: HackathonEvent = {
    ...draft,
    id: "event-ai-customer-care",
    name: "AI for Customer Care",
    description:
      "Build practical AI tools that give service teams more time for the work that matters.",
    startDate: dayOffset(now, 20),
    endDate: dayOffset(now, 52),
    deadlines: {
      applications: dayOffset(now, 16),
      submissions: dayOffset(now, 46),
      judging: dayOffset(now, 50),
      results: dayOffset(now, 52),
    },
    tracks: [{ id: "event-ai-customer-care-track-1", name: "Agent assistance", description: "" }],
    visitedSteps: ["details", "participation"],
    lastStep: "participation",
  }

  return [
    seededDraft,
    seedEvent(
      {
        id: "event-climate-data",
        name: "Climate Data Challenge",
        description: "Turn open climate data into tools that help communities plan ahead.",
        start: 10,
        end: 40,
        updatedOffset: -1,
        published: true,
        slug: "climate-data-challenge",
      },
      now,
    ),
    seedEvent(
      {
        id: "event-finance-sprint",
        name: "Future of Finance Sprint",
        description: "A month-long sprint to prototype the next generation of money tools.",
        start: -5,
        end: 25,
        updatedOffset: -3,
        published: true,
        slug: "future-of-finance-sprint",
      },
      now,
    ),
    seedEvent(
      {
        id: "event-automation-jam",
        name: "Internal Automation Jam",
        description: "Automate the repetitive work that slows our teams down.",
        start: -60,
        end: -30,
        updatedOffset: -30,
        published: true,
        slug: "internal-automation-jam",
      },
      now,
    ),
  ]
}

/**
 * Builds seeded applications for one event.
 * @param eventId - Event the applications belong to.
 * @param status - Status for every record.
 * @param count - Number of records.
 * @param offset - Index into the applicant name list to start from.
 * @param now - Reference moment.
 * @return Application records.
 */
function seedApplications(
  eventId: string,
  status: ApplicationStatus,
  count: number,
  offset: number,
  now: Date,
): ApplicationRecord[] {
  return Array.from({ length: count }, (_unused, index) => {
    const name = SEED_APPLICANT_NAMES[(offset + index) % SEED_APPLICANT_NAMES.length]
    const emailName = name.toLowerCase().replace(" ", ".")

    return {
      id: `${eventId}-${status}-${index + 1}`,
      eventId,
      name,
      email: `${emailName}@example.com`,
      appliedAt: addDays(now, -(index + 1)).toISOString(),
      status,
    }
  })
}

/**
 * Creates the initial store contents.
 * @param now - Reference moment that seeded dates are relative to.
 * @return A complete seeded state.
 */
export function createSeedState(now: Date): StoreState {
  return {
    version: STORE_VERSION,
    company: { ...SEED_COMPANY },
    members: createSeedMembers(now),
    events: createSeedEvents(now),
    applications: [
      ...seedApplications("event-climate-data", "pending", 12, 0, now),
      ...seedApplications("event-finance-sprint", "pending", 4, 2, now),
      ...seedApplications("event-finance-sprint", "approved", 3, 6, now),
      ...seedApplications("event-automation-jam", "approved", 2, 9, now),
    ],
    currentUserId: ALEX_ID,
  }
}
