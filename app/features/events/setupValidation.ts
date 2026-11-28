import type { HackathonEvent, SetupStepId, SetupStepState } from "./types"
import { SETUP_STEPS } from "./types"

export type FieldErrors = Record<string, string>

export interface PublishChecklistItem {
  id: string
  label: string
  done: boolean
  fixStep: SetupStepId
}

export const NAME_MAX_LENGTH = 80
export const DESCRIPTION_MAX_LENGTH = 280
export const TEAM_SIZE_LIMIT = 10
export const MAX_SCORE_LIMIT = 100
export const TOTAL_WEIGHT = 100

export const ERROR_KEYS = {
  name: "name",
  description: "description",
  startDate: "startDate",
  endDate: "endDate",
  applications: "applications",
  submissions: "submissions",
  judging: "judging",
  results: "results",
  tracks: "tracks",
  questions: "questions",
  teamSize: "teamSize",
  docUrl: "docUrl",
  requirements: "requirements",
  submissionDeadline: "submissionDeadline",
  criteria: "criteria",
  weights: "weights",
} as const

const CRITERION_NAME_PREFIX = "criterionName:"
const CRITERION_SCORE_PREFIX = "criterionMaxScore:"
const REQUIREMENT_PREFIX = "requirement:"

/**
 * Builds the error key for a criterion name field.
 * @param criterionId - Id of the criterion.
 * @return Key used in the error record.
 */
export function criterionNameKey(criterionId: string): string {
  return `${CRITERION_NAME_PREFIX}${criterionId}`
}

/**
 * Builds the error key for a criterion max score field.
 * @param criterionId - Id of the criterion.
 * @return Key used in the error record.
 */
export function criterionScoreKey(criterionId: string): string {
  return `${CRITERION_SCORE_PREFIX}${criterionId}`
}

/**
 * Builds the error key for a custom requirement label.
 * @param requirementId - Id of the requirement.
 * @return Key used in the error record.
 */
export function requirementKey(requirementId: string): string {
  return `${REQUIREMENT_PREFIX}${requirementId}`
}

/**
 * Checks whether a value is a valid https URL.
 * @param value - Text to test.
 * @return True when the value parses as a URL using https.
 */
export function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

/**
 * Validates the Event details step.
 * @param event - Event draft.
 * @return Field key to message; empty when valid.
 */
export function validateDetails(event: HackathonEvent): FieldErrors {
  const errors: FieldErrors = {}
  const name = event.name.trim()
  const description = event.description.trim()

  if (!name) {
    errors[ERROR_KEYS.name] = "Enter an event name."
  } else if (name.length > NAME_MAX_LENGTH) {
    errors[ERROR_KEYS.name] = `Event name must be ${NAME_MAX_LENGTH} characters or fewer.`
  }

  if (!description) {
    errors[ERROR_KEYS.description] = "Enter a description."
  } else if (description.length > DESCRIPTION_MAX_LENGTH) {
    errors[ERROR_KEYS.description] =
      `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }

  if (!event.startDate) {
    errors[ERROR_KEYS.startDate] = "Choose a start date."
  }

  if (!event.endDate) {
    errors[ERROR_KEYS.endDate] = "Choose an end date."
  } else if (event.startDate && event.endDate < event.startDate) {
    errors[ERROR_KEYS.endDate] = "End date must be on or after the start date."
  }

  Object.assign(errors, validateDeadlines(event))

  const hasNamedTrack = event.tracks.some((track) => track.name.trim().length > 0)

  if (!hasNamedTrack) {
    errors[ERROR_KEYS.tracks] = "Add at least one track with a name."
  }

  return errors
}

/**
 * Validates the four key deadlines.
 * @param event - Event draft.
 * @return Field key to message for deadline fields only.
 */
function validateDeadlines(event: HackathonEvent): FieldErrors {
  const errors: FieldErrors = {}
  const { deadlines } = event
  const ordered = [
    { key: ERROR_KEYS.applications, label: "Applications", value: deadlines.applications },
    { key: ERROR_KEYS.submissions, label: "Submissions", value: deadlines.submissions },
    { key: ERROR_KEYS.judging, label: "Judging", value: deadlines.judging },
    { key: ERROR_KEYS.results, label: "Results", value: deadlines.results },
  ]

  ordered.forEach((deadline) => {
    if (!deadline.value) {
      errors[deadline.key] = `Choose a ${deadline.label.toLowerCase()} deadline.`
    }
  })

  ordered.forEach((deadline, index) => {
    const previous = ordered[index - 1]

    if (!previous || !deadline.value || !previous.value || errors[deadline.key]) {
      return
    }

    if (deadline.value < previous.value) {
      errors[deadline.key] =
        `${deadline.label} deadline must be on or after the ${previous.label.toLowerCase()} deadline.`
    }
  })

  const applicationsAfterEnd =
    deadlines.applications && event.endDate && deadlines.applications > event.endDate

  if (applicationsAfterEnd && !errors[ERROR_KEYS.applications]) {
    errors[ERROR_KEYS.applications] = "Applications deadline must be on or before the end date."
  }

  return errors
}

/**
 * Validates the Participation step.
 * @param event - Event draft.
 * @return Field key to message; empty when valid.
 */
export function validateParticipation(event: HackathonEvent): FieldErrors {
  const errors: FieldErrors = {}
  const hasQuestion = event.questions.some((question) => question.text.trim().length > 0)

  if (!hasQuestion) {
    errors[ERROR_KEYS.questions] = "Add at least one application question."
  }

  if (event.allowTeams) {
    const { minTeamSize, maxTeamSize } = event
    const isValidRange =
      minTeamSize >= 1 && minTeamSize <= maxTeamSize && maxTeamSize <= TEAM_SIZE_LIMIT

    if (!isValidRange) {
      errors[ERROR_KEYS.teamSize] =
        `Team size must be between 1 and ${TEAM_SIZE_LIMIT}, with the minimum no larger than the maximum.`
    }
  }

  return errors
}

/**
 * Validates the Optional modules step.
 * @param event - Event draft.
 * @return Field key to message; empty when valid.
 */
export function validateModules(event: HackathonEvent): FieldErrors {
  const errors: FieldErrors = {}

  if (event.developerDocs.enabled && !isHttpsUrl(event.developerDocs.docUrl.trim())) {
    errors[ERROR_KEYS.docUrl] = "Enter a valid https:// link."
  }

  return errors
}

/**
 * Validates the Submissions and judging step.
 * @param event - Event draft.
 * @return Field key to message; empty when valid.
 */
export function validateSubmissions(event: HackathonEvent): FieldErrors {
  const errors: FieldErrors = {}
  const enabledRequirements = event.requirements.filter((requirement) => requirement.enabled)

  if (enabledRequirements.length === 0) {
    errors[ERROR_KEYS.requirements] = "Select at least one submission requirement."
  }

  event.requirements.forEach((requirement) => {
    if (requirement.isCustom && !requirement.label.trim()) {
      errors[requirementKey(requirement.id)] = "Enter a name for this field."
    }
  })

  if (!event.deadlines.submissions) {
    errors[ERROR_KEYS.submissionDeadline] = "Choose a submission deadline."
  }

  Object.assign(errors, validateCriteria(event))

  return errors
}

/**
 * Validates judging criteria and their weights.
 * @param event - Event draft.
 * @return Field key to message for criteria fields only.
 */
function validateCriteria(event: HackathonEvent): FieldErrors {
  const errors: FieldErrors = {}

  if (event.criteria.length === 0) {
    errors[ERROR_KEYS.criteria] = "Add at least one judging criterion."
  }

  event.criteria.forEach((criterion) => {
    if (!criterion.name.trim()) {
      errors[criterionNameKey(criterion.id)] = "Enter a criterion name."
    }

    const isValidScore =
      Number.isFinite(criterion.maxScore) &&
      criterion.maxScore >= 1 &&
      criterion.maxScore <= MAX_SCORE_LIMIT

    if (!isValidScore) {
      errors[criterionScoreKey(criterion.id)] = `Use a score from 1 to ${MAX_SCORE_LIMIT}.`
    }
  })

  const totalWeight = getTotalWeight(event)

  if (event.criteria.length > 0 && totalWeight !== TOTAL_WEIGHT) {
    errors[ERROR_KEYS.weights] = `Weights must total ${TOTAL_WEIGHT}%.`
  }

  return errors
}

/**
 * Sums the weights of every judging criterion.
 * @param event - Event draft.
 * @return Total weight as a whole-number percent.
 */
export function getTotalWeight(event: Pick<HackathonEvent, "criteria">): number {
  return event.criteria.reduce((total, criterion) => total + (Number(criterion.weight) || 0), 0)
}

/**
 * Tells whether an error key belongs to the judging criteria group.
 * @param key - Key from `validateSubmissions`.
 * @return True for criteria, criterion and weight keys.
 */
function isCriteriaKey(key: string): boolean {
  return (
    key === ERROR_KEYS.criteria ||
    key === ERROR_KEYS.weights ||
    key.startsWith(CRITERION_NAME_PREFIX) ||
    key.startsWith(CRITERION_SCORE_PREFIX)
  )
}

/**
 * Builds the ordered list of items that must be done before publishing.
 * @param event - Event draft.
 * @return Checklist rows with their done state and the step that fixes them.
 */
export function getPublishChecklist(event: HackathonEvent): PublishChecklistItem[] {
  const submissionErrors = validateSubmissions(event)
  const requirementErrorKeys = Object.keys(submissionErrors).filter((key) => !isCriteriaKey(key))
  const criteriaErrorKeys = Object.keys(submissionErrors).filter(isCriteriaKey)

  return [
    {
      id: "details",
      label: "Event name, dates and description",
      done: Object.keys(validateDetails(event)).length === 0,
      fixStep: "details",
    },
    {
      id: "participation",
      label: "Participation and team rules",
      done: Object.keys(validateParticipation(event)).length === 0,
      fixStep: "participation",
    },
    {
      id: "submissions",
      label: "Submission requirements and deadline",
      done: requirementErrorKeys.length === 0,
      fixStep: "submissions",
    },
    {
      id: "criteria",
      label: "Judging criteria total 100%",
      done: criteriaErrorKeys.length === 0,
      fixStep: "submissions",
    },
    {
      id: "judges",
      label: "Assign at least one judge",
      done: event.judgeIds.length > 0,
      fixStep: "submissions",
    },
  ]
}

/**
 * Tells whether an event can be published.
 * @param event - Event draft.
 * @return True when every checklist item is done and the modules are valid.
 */
export function canPublish(event: HackathonEvent): boolean {
  const checklistDone = getPublishChecklist(event).every((item) => item.done)
  return checklistDone && Object.keys(validateModules(event)).length === 0
}

/**
 * Validates one step by its id.
 * @param event - Event draft.
 * @param stepId - Step to validate.
 * @return Field key to message; for review, a single `blocking` entry when publishing is blocked.
 */
export function validateStep(event: HackathonEvent, stepId: SetupStepId): FieldErrors {
  switch (stepId) {
    case "details":
      return validateDetails(event)
    case "participation":
      return validateParticipation(event)
    case "modules":
      return validateModules(event)
    case "submissions":
      return validateSubmissions(event)
    case "review":
      return canPublish(event) ? {} : { blocking: "Complete all required items to publish." }
  }
}

/**
 * Computes the stepper state of every setup step.
 * @param event - Event draft.
 * @param currentStep - Step the organizer is viewing.
 * @return Step id to state.
 */
export function getSetupStepStates(
  event: HackathonEvent,
  currentStep: SetupStepId,
): Record<SetupStepId, SetupStepState> {
  const states = {} as Record<SetupStepId, SetupStepState>

  SETUP_STEPS.forEach((step) => {
    const hasErrors = Object.keys(validateStep(event, step.id)).length > 0

    if (step.id === currentStep) {
      const isBlockedReview = step.id === "review" && hasErrors
      states[step.id] = isBlockedReview ? "has_errors" : "in_progress"
      return
    }

    if (!event.visitedSteps.includes(step.id)) {
      states[step.id] = "not_started"
      return
    }

    states[step.id] = hasErrors ? "has_errors" : "complete"
  })

  return states
}
