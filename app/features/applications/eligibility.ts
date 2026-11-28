import type { Application, EligibilityResult } from "./types"

/**
 * Judges whether an applicant confirmed every eligibility rule.
 * @param application - Application to check.
 * @return "meets" when every confirmation is true, otherwise "needs_review".
 */
export function getEligibility(application: Pick<Application, "eligibility">): EligibilityResult {
  const allConfirmed = application.eligibility.every((item) => item.confirmed)
  return allConfirmed ? "meets" : "needs_review"
}
