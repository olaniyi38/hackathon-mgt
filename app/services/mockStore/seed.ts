import { addDays, format } from "date-fns"

import {
  createDefaultEligibility,
  createDefaultQuestions,
  createDefaultRequirements,
  createEmptyEvent,
} from "~/features/events/defaults"
import { getDeadlineInstant } from "~/features/events/deadlines"
import type { HackathonEvent, JudgingCriterion } from "~/features/events/types"
import type { Member } from "~/features/people/types"

import type { Application, ApplicationStatus } from "~/features/applications/types"
import type { JudgeAssignment, Score } from "~/features/judging/types"
import type { Submission } from "~/features/submissions/types"
import type { Team, TeamMember } from "~/features/teams/types"

import type { Company, StoreState } from "./types"

export const STORE_VERSION = 4

const ISO_DAY_FORMAT = "yyyy-MM-dd"
const COMPANY_EMAIL_DOMAIN = "northstarlabs.com"
const MAYA_ID = "member-maya"
const ALEX_ID = "member-alex"
const PRIYA_ID = "member-priya"
const SAM_ID = "member-sam"
const ALEX_NAME = "Alex Morgan"
const MS_PER_DAY = 86_400_000
const MS_PER_MINUTE = 60_000
const APPLICANT_ACTOR = "Applicant"
const FINANCE_ID = "event-finance-sprint"
const CLIMATE_ID = "event-climate-data"
const JAM_ID = "event-automation-jam"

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
  "Jamie Chen",
  "Priyanka Nair",
  "Daniel Ortiz",
  "Hannah Weiss",
  "Kofi Mensah",
  "Elena Petrova",
  "Marcus Reid",
  "Yuki Sato",
  "Isabel Costa",
  "Tariq Aziz",
  "Omar Williams",
  "Noah Patel",
  "Anika Roy",
  "Chloe Dubois",
  "Leila Haddad",
  "Ben Carter",
  "Rahul Mehta",
  "Grace Okoye",
  "Tomas Novak",
  "Aisha Khan",
  "Diego Alvarez",
  "Sofia Martins",
  "Victor Lang",
  "Mei Lin",
]

const SEED_ANSWERS = [
  "A support copilot that summarises long customer threads for agents.",
  "Four years building internal tools and data products.",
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
      role: "admin",
      status: "active",
      invitedAt: iso(-200),
      joinedAt: iso(-199),
    }),
    seedMember(PRIYA_ID, "Priya Shah", {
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
    seedMember(SAM_ID, "Sam Okafor", {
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
  /** Day offsets for applications, submissions, judging and results deadlines. */
  deadlineOffsets?: [number, number, number, number]
  judgeIds?: string[]
  scoresReleasedOffset?: number
}

/**
 * Computes the four deadlines of a seeded event.
 * @param input - Seed input, optionally with explicit offsets.
 * @param now - Reference moment.
 * @return Deadlines as ISO day strings.
 */
function createSeedDeadlines(input: SeedEventInput, now: Date): HackathonEvent["deadlines"] {
  const [applications, submissions, judging, results] = input.deadlineOffsets ?? [
    input.start - 3,
    input.end - 5,
    input.end - 2,
    input.end,
  ]

  return {
    applications: dayOffset(now, applications),
    submissions: dayOffset(now, submissions),
    judging: dayOffset(now, judging),
    results: dayOffset(now, results),
  }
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
    deadlines: createSeedDeadlines(input, now),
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
    judgeIds: input.judgeIds ?? [MAYA_ID],
    visitedSteps: ["details", "participation", "modules", "submissions", "review"],
    lastStep: "review",
    publishedAt: input.published ? addDays(now, input.updatedOffset - 7).toISOString() : null,
    scoresReleasedAt:
      input.scoresReleasedOffset === undefined
        ? null
        : addDays(now, input.scoresReleasedOffset).toISOString(),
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
        id: CLIMATE_ID,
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
        id: FINANCE_ID,
        name: "Future of Finance Sprint",
        description: "A month-long sprint to prototype the next generation of money tools.",
        start: -5,
        end: 25,
        updatedOffset: -3,
        published: true,
        slug: "future-of-finance-sprint",
        deadlineOffsets: [-2, 3, 10, 14],
        judgeIds: [MAYA_ID, SAM_ID],
      },
      now,
    ),
    seedEvent(
      {
        id: JAM_ID,
        name: "Internal Automation Jam",
        description: "Automate the repetitive work that slows our teams down.",
        start: -60,
        end: -30,
        updatedOffset: -30,
        published: true,
        slug: "internal-automation-jam",
        judgeIds: [MAYA_ID, SAM_ID],
        scoresReleasedOffset: -28,
      },
      now,
    ),
  ]
}

interface ApplicantSeed {
  index: number
  status: ApplicationStatus
  needsReview: boolean
  teamId: string | null
}

/**
 * Builds one seeded application with answers, eligibility and history.
 * @param event - Event applied to.
 * @param input - Which name, status and team.
 * @param position - Position in the event's list (drives the applied date).
 * @param now - Reference moment.
 * @return The application.
 */
function seedApplication(
  event: HackathonEvent,
  input: ApplicantSeed,
  position: number,
  now: Date,
): Application {
  const name = SEED_APPLICANT_NAMES[input.index % SEED_APPLICANT_NAMES.length]
  const id = `${event.id}-app-${position + 1}`
  const appliedAt = addDays(now, -(position + 1)).toISOString()
  const enabledRules = event.eligibility.filter((rule) => rule.enabled)
  const history: Application["history"] = [
    {
      id: `${id}-h1`,
      action: "submitted",
      at: appliedAt,
      actorName: APPLICANT_ACTOR,
      reason: null,
    },
  ]

  if (input.status !== "pending") {
    history.push({
      id: `${id}-h2`,
      action: input.status,
      at: addDays(new Date(appliedAt), 1).toISOString(),
      actorName: ALEX_NAME,
      reason: input.status === "rejected" ? "Does not meet the event requirements." : null,
    })
  }

  return {
    id,
    eventId: event.id,
    name,
    email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
    appliedAt,
    status: input.status,
    answers: event.questions.map((question, questionIndex) => ({
      questionId: question.id,
      question: question.text,
      answer: SEED_ANSWERS[questionIndex % SEED_ANSWERS.length],
    })),
    eligibility: enabledRules.map((rule, ruleIndex) => ({
      ruleId: rule.id,
      label: rule.label,
      confirmed: !(input.needsReview && ruleIndex === enabledRules.length - 1),
    })),
    teamId: input.teamId,
    history,
  }
}

/**
 * Builds a joined team member.
 * @param application - Applicant record.
 * @param role - Owner or member.
 * @param status - Joined or invited.
 * @return The team member.
 */
function seedMemberOf(
  application: Application,
  role: TeamMember["role"],
  status: TeamMember["status"],
): TeamMember {
  return { applicationId: application.id, role, status }
}

interface FinanceSeed {
  applications: Application[]
  teams: Team[]
  submissions: Submission[]
  assignments: JudgeAssignment[]
  scores: Score[]
}

const FINANCE_PENDING_COUNT = 10
const FINANCE_NEEDS_REVIEW = [1, 4, 6, 8]
const FINANCE_APPROVED_END = 21
const FINANCE_TOTAL = 24

/**
 * Builds the Future of Finance Sprint workspace data.
 * @param event - The event.
 * @param now - Reference moment.
 * @return Applications, teams, submissions, assignments and scores.
 */
function seedFinanceSprint(event: HackathonEvent, now: Date): FinanceSeed {
  const teamIds = ["signal", "care", "support", "agent"].map((key) => `${event.id}-team-${key}`)
  const teamOfIndex: Record<number, string> = {
    10: teamIds[0],
    11: teamIds[0],
    12: teamIds[0],
    14: teamIds[1],
    15: teamIds[1],
    16: teamIds[2],
    17: teamIds[3],
    18: teamIds[3],
    19: teamIds[3],
    20: teamIds[3],
  }

  const applications = Array.from({ length: FINANCE_TOTAL }, (_unused, index) => {
    const status: ApplicationStatus =
      index < FINANCE_PENDING_COUNT
        ? "pending"
        : index < FINANCE_APPROVED_END
          ? "approved"
          : "rejected"
    const needsReview = FINANCE_NEEDS_REVIEW.includes(index) || status === "rejected"
    return seedApplication(
      event,
      { index, status, needsReview, teamId: teamOfIndex[index] ?? null },
      index,
      now,
    )
  })

  const member = (index: number, role: TeamMember["role"], status: TeamMember["status"]) =>
    seedMemberOf(applications[index], role, status)

  const teams: Team[] = [
    {
      id: teamIds[0],
      eventId: event.id,
      name: "Signal Studio",
      // The invited member has not joined yet, so their application has no team.
      members: [
        member(10, "owner", "joined"),
        member(11, "member", "joined"),
        member(12, "member", "joined"),
        member(13, "member", "invited"),
      ],
    },
    {
      id: teamIds[1],
      eventId: event.id,
      name: "CareCraft",
      members: [member(14, "owner", "joined"), member(15, "member", "joined")],
    },
    {
      id: teamIds[2],
      eventId: event.id,
      name: "Support Sprint",
      members: [member(16, "owner", "joined")],
    },
    {
      id: teamIds[3],
      eventId: event.id,
      name: "Agent Ally",
      members: [
        member(17, "owner", "joined"),
        member(18, "member", "joined"),
        member(19, "member", "joined"),
        member(20, "member", "joined"),
      ],
    },
  ]

  const emptyLinks = { demo: null, repository: null, video: null, extraFile: null }
  const submissions: Submission[] = [
    {
      id: `${event.id}-submission-1`,
      eventId: event.id,
      teamId: teamIds[0],
      projectName: "Relay",
      trackId: `${event.id}-track-1`,
      description: "Relay routes every customer thread to the agent best placed to resolve it.",
      links: {
        demo: "https://relay-demo.example.com/watch",
        repository: "https://github.com/signal-studio/relay",
        video: "https://videos.example.com/relay",
        extraFile: "https://files.example.com/relay-deck.pdf",
      },
      customFields: {},
      submittedAt: addDays(now, -1).toISOString(),
      updatedAt: addDays(now, -1).toISOString(),
    },
    {
      id: `${event.id}-submission-2`,
      eventId: event.id,
      teamId: teamIds[1],
      projectName: "Care Compass",
      trackId: `${event.id}-track-2`,
      description: "Care Compass surfaces the themes behind rising support volume.",
      links: { ...emptyLinks, repository: "https://github.com/carecraft/compass" },
      customFields: {},
      submittedAt: addDays(now, -1).toISOString(),
      updatedAt: addDays(now, -2).toISOString(),
    },
    {
      id: `${event.id}-submission-3`,
      eventId: event.id,
      teamId: teamIds[3],
      projectName: "Answer Flow",
      trackId: `${event.id}-track-2`,
      description: "Answer Flow drafts replies from the knowledge base for agents to approve.",
      links: { ...emptyLinks, demo: "https://answerflow.example.com/demo" },
      customFields: {},
      submittedAt: addDays(now, -1).toISOString(),
      updatedAt: addDays(now, -1).toISOString(),
    },
  ]

  const assignments: JudgeAssignment[] = [MAYA_ID, SAM_ID].map((judgeId) => ({
    id: `${event.id}-assignment-${judgeId}`,
    eventId: event.id,
    submissionId: submissions[0].id,
    judgeId,
  }))
  // Maya also has a draft-scored project and an unscored one, so her list shows every state.
  const mayaCareAssignment: JudgeAssignment = {
    id: `${submissions[1].id}-assignment-${MAYA_ID}`,
    eventId: event.id,
    submissionId: submissions[1].id,
    judgeId: MAYA_ID,
  }
  const mayaAnswerAssignment: JudgeAssignment = {
    id: `${submissions[2].id}-assignment-${MAYA_ID}`,
    eventId: event.id,
    submissionId: submissions[2].id,
    judgeId: MAYA_ID,
  }
  assignments.push(mayaCareAssignment, mayaAnswerAssignment)

  const criteriaIds = event.criteria.map((criterion) => criterion.id)
  const scoreAt = addDays(now, -1).toISOString()
  const scores: Score[] = [
    {
      id: `${event.id}-score-maya`,
      assignmentId: assignments[0].id,
      criterionScores: { [criteriaIds[0]]: 8, [criteriaIds[1]]: 7, [criteriaIds[2]]: 9 },
      comment: "Clear value and a polished demo.",
      status: "submitted",
      updatedAt: scoreAt,
    },
    {
      id: `${event.id}-score-sam`,
      assignmentId: assignments[1].id,
      criterionScores: { [criteriaIds[0]]: 7, [criteriaIds[1]]: 6 },
      comment: "",
      status: "draft",
      updatedAt: scoreAt,
    },
    {
      id: `${event.id}-score-maya-care`,
      assignmentId: mayaCareAssignment.id,
      criterionScores: { [criteriaIds[0]]: 6, [criteriaIds[1]]: 7 },
      comment: "",
      status: "draft",
      updatedAt: scoreAt,
    },
  ]

  return { applications, teams, submissions, assignments, scores }
}

/**
 * Builds the Climate Data Challenge applications (all pending).
 * @param event - The event.
 * @param now - Reference moment.
 * @return Twelve pending applications.
 */
function seedClimateApplications(event: HackathonEvent, now: Date): Application[] {
  return Array.from({ length: CLIMATE_PENDING_COUNT }, (_unused, index) =>
    seedApplication(
      event,
      { index, status: "pending", needsReview: index % 4 === 1, teamId: null },
      index,
      now,
    ),
  )
}

const CLIMATE_PENDING_COUNT = 12
const LATE_MINUTES = 14
const JAM_SCORES: [number, number, number][][] = [
  [
    [9, 8, 9],
    [8, 8, 8],
  ],
  [
    [6, 7, 5],
    [7, 6, 6],
  ],
]

/**
 * Builds the completed Internal Automation Jam workspace data.
 * @param event - The event.
 * @param now - Reference moment.
 * @return Two teams, one on time and one late, fully scored.
 */
function seedAutomationJam(event: HackathonEvent, now: Date): FinanceSeed {
  const applications = Array.from({ length: 4 }, (_unused, index) =>
    seedApplication(
      event,
      {
        index: 10 + index,
        status: "approved",
        needsReview: false,
        teamId: `${event.id}-team-${index < 2 ? "flow" : "task"}`,
      },
      index,
      now,
    ),
  )
  const teams: Team[] = [
    {
      id: `${event.id}-team-flow`,
      eventId: event.id,
      name: "Flow Forge",
      members: [
        seedMemberOf(applications[0], "owner", "joined"),
        seedMemberOf(applications[1], "member", "joined"),
      ],
    },
    {
      id: `${event.id}-team-task`,
      eventId: event.id,
      name: "Task Titans",
      members: [
        seedMemberOf(applications[2], "owner", "joined"),
        seedMemberOf(applications[3], "member", "joined"),
      ],
    },
  ]
  const deadlineInstant = getDeadlineInstant(event.deadlines.submissions ?? dayOffset(now, 0))
  const onTime = new Date(deadlineInstant.getTime() - MS_PER_DAY).toISOString()
  const late = new Date(deadlineInstant.getTime() + LATE_MINUTES * MS_PER_MINUTE).toISOString()
  const links = (slug: string) => ({
    demo: `https://${slug}.example.com/demo`,
    repository: `https://github.com/${slug}/app`,
    video: null,
    extraFile: null,
  })
  const submissions: Submission[] = [
    {
      id: `${event.id}-submission-1`,
      eventId: event.id,
      teamId: teams[0].id,
      projectName: "Rivet",
      trackId: `${event.id}-track-1`,
      description: "Rivet turns repeated spreadsheet chores into one-click flows.",
      links: links("rivet"),
      customFields: {},
      submittedAt: onTime,
      updatedAt: onTime,
    },
    {
      id: `${event.id}-submission-2`,
      eventId: event.id,
      teamId: teams[1].id,
      projectName: "Cron Hero",
      trackId: `${event.id}-track-2`,
      description: "Cron Hero schedules and monitors recurring internal jobs.",
      links: links("cron-hero"),
      customFields: {},
      submittedAt: late,
      updatedAt: late,
    },
  ]
  const assignments: JudgeAssignment[] = []
  const scores: Score[] = []
  const criteriaIds = event.criteria.map((criterion) => criterion.id)

  submissions.forEach((submission, submissionIndex) => {
    ;[MAYA_ID, SAM_ID].forEach((judgeId, judgeIndex) => {
      const assignmentId = `${submission.id}-assignment-${judgeId}`
      assignments.push({
        id: assignmentId,
        eventId: event.id,
        submissionId: submission.id,
        judgeId,
      })
      const values = JAM_SCORES[submissionIndex][judgeIndex]
      scores.push({
        id: `${assignmentId}-score`,
        assignmentId,
        criterionScores: Object.fromEntries(criteriaIds.map((id, index) => [id, values[index]])),
        comment: "",
        status: "submitted",
        updatedAt: onTime,
      })
    })
  })

  return { applications, teams, submissions, assignments, scores }
}

/**
 * Creates the initial store contents.
 * @param now - Reference moment that seeded dates are relative to.
 * @return A complete seeded state.
 */
export function createSeedState(now: Date): StoreState {
  const events = createSeedEvents(now)
  const findEvent = (id: string) => events.find((event) => event.id === id) as HackathonEvent
  const finance = seedFinanceSprint(findEvent(FINANCE_ID), now)
  const jam = seedAutomationJam(findEvent(JAM_ID), now)

  return {
    version: STORE_VERSION,
    participantAccounts: [],
    participantDrafts: [],
    participantSessionAccountId: null,
    participantJoinCodes: {},
    participantResults: [],
    participantReadNotifications: {},
    participantTeamInvitations: [],
    company: { ...SEED_COMPANY },
    members: createSeedMembers(now),
    events,
    applications: [
      ...seedClimateApplications(findEvent(CLIMATE_ID), now),
      ...finance.applications,
      ...jam.applications,
    ],
    teams: [...finance.teams, ...jam.teams],
    submissions: [...finance.submissions, ...jam.submissions],
    assignments: [...finance.assignments, ...jam.assignments],
    scores: [...finance.scores, ...jam.scores],
    currentUserId: ALEX_ID,
    currentOrganizerId: PRIYA_ID,
    currentJudgeId: MAYA_ID,
  }
}
