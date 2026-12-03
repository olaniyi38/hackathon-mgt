import type { HackathonEvent } from "~/features/events/types"
import type { ParticipantDraft } from "~/features/participant/types"

export const PROFILE_FIELDS = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["phone", "Phone number"],
  ["dateOfBirth", "Date of birth"],
  ["gender", "Gender"],
  ["address", "Residential address"],
  ["occupation", "Occupation"],
  ["fieldOfStudy", "Field of study"],
  ["degree", "Degree"],
  ["experience", "Years of experience"],
  ["preferredLanguage", "Preferred programming language"],
] as const

/**
 * Validates the reusable participant profile.
 * @param profile - Current account details.
 * @return Errors keyed by profile field.
 */
export function validateParticipantProfile(
  profile: ParticipantDraft["profile"],
): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const [field, label] of PROFILE_FIELDS) {
    if (!profile[field].trim()) errors[field] = `${label} is required.`
  }
  const experience = Number(profile.experience)
  if (profile.experience.trim() && (!Number.isFinite(experience) || experience < 0))
    errors.experience = "Enter a valid number of years."
  return errors
}

/**
 * Validates a complete application before submission.
 * @param draft - Participant's current answers.
 * @param event - Event requirements.
 * @param verified - Whether the account has verified identity.
 * @return Field errors keyed by field or question id.
 */
export function validateApplication(
  draft: ParticipantDraft,
  event: HackathonEvent,
  verified: boolean,
): Record<string, string> {
  const errors = validateParticipantProfile(draft.profile)
  for (const question of event.questions) {
    if (question.required && !draft.answers[question.id]?.trim())
      errors[question.id] = "This answer is required."
  }
  for (const rule of event.eligibility.filter((item) => item.enabled)) {
    if (!draft.eligibility[rule.id]) errors[rule.id] = "Please confirm this requirement."
  }
  if (event.identityVerification && !verified) errors.identity = "Verify your identity to continue."
  return errors
}
