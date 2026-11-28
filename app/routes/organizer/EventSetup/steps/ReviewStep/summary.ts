import { formatEventDates } from "~/features/events/format"
import type { HackathonEvent, SetupStepId } from "~/features/events/types"
import type { Member } from "~/features/people/types"

export interface SetupSummaryRow {
  stepId: SetupStepId
  title: string
  summary: string
}

const SEPARATOR = " · "
const UNNAMED_EVENT = "Untitled event"
const MANUAL_REVIEW = "Manual review"
const AUTO_APPROVAL = "Automatic approval"
const INDIVIDUAL = "Individual participation"
const NO_MODULES = "No optional modules"
const DOCS_ENABLED = "Developer documentation enabled"
const IDENTITY_ENABLED = "Identity verification enabled"

/**
 * Picks the singular or plural form of a noun for a count.
 * @param count - Number of items.
 * @param singular - Singular noun.
 * @param plural - Plural noun.
 * @return "{count} {noun}".
 */
function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

/**
 * Summarises the Participation step.
 * @param event - Event draft.
 * @return Review mode and team rule.
 */
function summarizeParticipation(event: HackathonEvent): string {
  const review = event.manualReview ? MANUAL_REVIEW : AUTO_APPROVAL
  const teams = event.allowTeams ? `Teams of up to ${event.maxTeamSize}` : INDIVIDUAL
  return `${review}${SEPARATOR}${teams}`
}

/**
 * Summarises the optional modules that are turned on.
 * @param event - Event draft.
 * @return Comma list of enabled modules, or a "none" label.
 */
function summarizeModules(event: HackathonEvent): string {
  const enabled: string[] = []

  if (event.developerDocs.enabled) {
    enabled.push(DOCS_ENABLED)
  }

  if (event.identityVerification) {
    enabled.push(IDENTITY_ENABLED)
  }

  return enabled.length > 0 ? enabled.join(", ") : NO_MODULES
}

/**
 * Builds the four summary rows shown on the Review step.
 * @param event - Event draft.
 * @param members - Organization members, used to count judges that still exist.
 * @return One row per editable step.
 */
export function getSetupSummary(event: HackathonEvent, members: Member[]): SetupSummaryRow[] {
  const memberIds = new Set(members.map((member) => member.id))
  const judgeCount = event.judgeIds.filter((id) => memberIds.has(id)).length
  const requiredCount = event.requirements.filter((requirement) => requirement.enabled).length
  const name = event.name.trim() || UNNAMED_EVENT

  return [
    {
      stepId: "details",
      title: "Event details",
      summary: `${name}${SEPARATOR}${formatEventDates(event)}`,
    },
    { stepId: "participation", title: "Participation", summary: summarizeParticipation(event) },
    { stepId: "modules", title: "Optional modules", summary: summarizeModules(event) },
    {
      stepId: "submissions",
      title: "Submissions & judging",
      summary: [
        `${countLabel(requiredCount, "required item", "required items")}`,
        countLabel(event.criteria.length, "criterion", "criteria"),
        countLabel(judgeCount, "judge", "judges"),
      ].join(SEPARATOR),
    },
  ]
}
