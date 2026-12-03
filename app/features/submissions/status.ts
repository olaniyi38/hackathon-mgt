import { getEventDeadlineInstant } from "~/features/events/phase"
import type { HackathonEvent } from "~/features/events/types"

import type { Submission, SubmissionStatus } from "./types"

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  not_started: "Not started",
  draft: "Draft",
  submitted: "Submitted",
  late: "Late",
}

export interface RequirementResult {
  requirementId: string
  label: string
  met: boolean
}

const LABEL_DESCRIPTION = "project description"
const LABEL_DEMO = "demo link"
const LABEL_REPOSITORY = "repository link"
const LABEL_VIDEO = "video link"
const LABEL_EXTRA_FILE = "extra file"

/**
 * Checks whether any content has been entered for a submission.
 * @param submission - Submission to inspect.
 * @return True when the draft contains any project detail.
 */
function hasContent(submission: Submission): boolean {
  const hasLink = Object.values(submission.links).some(Boolean)
  const hasCustomField = Object.values(submission.customFields).some((value) =>
    Boolean(value.trim()),
  )
  return Boolean(
    submission.projectName.trim() ||
    submission.trackId ||
    submission.description.trim() ||
    hasLink ||
    hasCustomField,
  )
}

/**
 * Derives a submission's status.
 * @param submission - Submission, or undefined when the team has none.
 * @param event - Event whose submissions deadline applies.
 * @return not_started, draft, submitted or late.
 */
export function getSubmissionStatus(
  submission: Submission | undefined,
  event: Pick<HackathonEvent, "deadlines">,
): SubmissionStatus {
  if (!submission) {
    return "not_started"
  }

  if (!submission.submittedAt) {
    return hasContent(submission) ? "draft" : "not_started"
  }

  const deadline = getEventDeadlineInstant(event, "submissions")
  const submittedAfterDeadline =
    deadline !== null && new Date(submission.submittedAt).getTime() > deadline.getTime()
  return submittedAfterDeadline ? "late" : "submitted"
}

/**
 * Checks one enabled requirement against a submission.
 * @param submission - Submission, or undefined.
 * @param requirement - Requirement id, label and whether it is custom.
 * @return True when the requirement is met.
 */
function isRequirementMet(
  submission: Submission | undefined,
  requirement: { id: string; label: string; isCustom: boolean },
): boolean {
  if (!submission) {
    return false
  }

  if (requirement.isCustom) {
    return (submission.customFields[requirement.id] ?? "").trim().length > 0
  }

  const label = requirement.label.trim().toLowerCase()
  const linkByLabel: Record<string, string | null> = {
    [LABEL_DEMO]: submission.links.demo,
    [LABEL_REPOSITORY]: submission.links.repository,
    [LABEL_VIDEO]: submission.links.video,
    [LABEL_EXTRA_FILE]: submission.links.extraFile,
  }

  if (label === LABEL_DESCRIPTION) {
    return submission.description.trim().length > 0
  }

  return Boolean(linkByLabel[label])
}

/**
 * Lists every enabled requirement with whether the submission meets it.
 * @param submission - Submission, or undefined.
 * @param event - Event with requirements.
 * @return One result per enabled requirement.
 */
export function getRequirementResults(
  submission: Submission | undefined,
  event: Pick<HackathonEvent, "requirements">,
): RequirementResult[] {
  return event.requirements
    .filter((requirement) => requirement.enabled)
    .map((requirement) => ({
      requirementId: requirement.id,
      label: requirement.label,
      met: isRequirementMet(submission, requirement),
    }))
}
