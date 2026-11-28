import type {
  ApplicationQuestion,
  EligibilityRule,
  HackathonEvent,
  JudgingCriterion,
  SubmissionRequirement,
} from "./types"

export const DEFAULT_QUESTION_TEXTS = [
  "What would you like to build?",
  "Tell us about your experience",
]

export const ELIGIBILITY_PRESETS: { label: string; enabled: boolean }[] = [
  { label: "At least 18 years old", enabled: true },
  { label: "Located in an eligible country", enabled: true },
  { label: "Works in a relevant role", enabled: false },
  { label: "Agrees to event terms", enabled: false },
]

export const REQUIREMENT_PRESETS: { label: string; enabled: boolean }[] = [
  { label: "Project description", enabled: true },
  { label: "Demo link", enabled: true },
  { label: "Repository link", enabled: true },
  { label: "Video link", enabled: false },
  { label: "Extra file", enabled: false },
]

export const DEFAULT_CRITERIA: { name: string; description: string; weight: number }[] = [
  { name: "Impact", description: "How valuable is the solution?", weight: 40 },
  { name: "Execution", description: "How well is it built?", weight: 35 },
  { name: "Originality", description: "How novel is the approach?", weight: 25 },
]

export const DEFAULT_MAX_SCORE = 10
export const DEFAULT_MIN_TEAM_SIZE = 2
export const DEFAULT_MAX_TEAM_SIZE = 4

/**
 * Creates a unique id for a nested event record.
 * @param prefix - Short label for the kind of record.
 * @return Unique id string.
 */
export function createRecordId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`
}

/**
 * Builds the default application questions for a new event.
 * @return Two required questions.
 */
export function createDefaultQuestions(): ApplicationQuestion[] {
  return DEFAULT_QUESTION_TEXTS.map((text) => ({
    id: createRecordId("question"),
    text,
    required: true,
  }))
}

/**
 * Builds the eligibility presets for a new event.
 * @return The four preset rules, the first two enabled.
 */
export function createDefaultEligibility(): EligibilityRule[] {
  return ELIGIBILITY_PRESETS.map((preset) => ({
    id: createRecordId("rule"),
    label: preset.label,
    enabled: preset.enabled,
    isCustom: false,
  }))
}

/**
 * Builds the submission requirement presets for a new event.
 * @return The five preset requirements.
 */
export function createDefaultRequirements(): SubmissionRequirement[] {
  return REQUIREMENT_PRESETS.map((preset) => ({
    id: createRecordId("requirement"),
    label: preset.label,
    enabled: preset.enabled,
    isCustom: false,
  }))
}

/**
 * Builds the default judging criteria for a new event.
 * @return Impact, Execution and Originality weighted 40, 35 and 25.
 */
export function createDefaultCriteria(): JudgingCriterion[] {
  return DEFAULT_CRITERIA.map((criterion) => ({
    id: createRecordId("criterion"),
    name: criterion.name,
    description: criterion.description,
    maxScore: DEFAULT_MAX_SCORE,
    weight: criterion.weight,
  }))
}

/**
 * Builds an empty draft event with the product defaults.
 * @param brandColor - Company default brand colour.
 * @param now - Creation moment.
 * @return A new unpublished event.
 */
export function createEmptyEvent(brandColor: string, now: Date): HackathonEvent {
  const timestamp = now.toISOString()

  return {
    id: createRecordId("event"),
    slug: "",
    name: "",
    description: "",
    startDate: null,
    endDate: null,
    format: "online",
    deadlines: { applications: null, submissions: null, judging: null, results: null },
    tracks: [{ id: createRecordId("track"), name: "", description: "" }],
    logoDataUrl: null,
    brandColor,
    questions: createDefaultQuestions(),
    eligibility: createDefaultEligibility(),
    manualReview: true,
    allowTeams: true,
    minTeamSize: DEFAULT_MIN_TEAM_SIZE,
    maxTeamSize: DEFAULT_MAX_TEAM_SIZE,
    participantInvitations: false,
    identityVerification: false,
    developerDocs: { enabled: false, docUrl: "", credentialInstructions: "" },
    requirements: createDefaultRequirements(),
    criteria: createDefaultCriteria(),
    judgeIds: [],
    visitedSteps: ["details"],
    lastStep: "details",
    publishedAt: null,
    scoresReleasedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}
