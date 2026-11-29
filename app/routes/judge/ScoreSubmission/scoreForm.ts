import { MISSING_SCORE_MESSAGE } from "~/features/judging/assignments"

/**
 * Converts entered text into numeric scores; blank or unreadable entries are left out of
 * validation as missing, and non-integers keep their numeric value so validation can flag them.
 * @param inputs - Raw text by criterion id.
 * @return Numeric scores by criterion id (blank entries omitted).
 */
export function parseScoreInputs(inputs: Record<string, string>): Record<string, number> {
  const parsed: Record<string, number> = {}

  for (const [criterionId, text] of Object.entries(inputs)) {
    const trimmed = text.trim()

    if (trimmed !== "") {
      parsed[criterionId] = Number(trimmed)
    }
  }

  return parsed
}

/**
 * Keeps only the scores a draft may store: whole numbers inside the allowed range.
 * @param scores - Numeric scores by criterion id.
 * @param errors - Validation errors by criterion id.
 * @return Scores without the invalid entries.
 */
export function pickValidScores(
  scores: Record<string, number>,
  errors: Record<string, string>,
): Record<string, number> {
  return Object.fromEntries(Object.entries(scores).filter(([criterionId]) => !errors[criterionId]))
}

/**
 * Hides "missing" messages until the judge tries to submit; range errors always show.
 * @param errors - Validation errors by criterion id.
 * @param hasTriedSubmit - Whether the judge pressed submit.
 * @return The errors to display.
 */
export function getVisibleErrors(
  errors: Record<string, string>,
  hasTriedSubmit: boolean,
): Record<string, string> {
  if (hasTriedSubmit) {
    return errors
  }

  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== MISSING_SCORE_MESSAGE),
  )
}

/**
 * Turns stored scores into the form's text inputs.
 * @param scores - Stored scores by criterion id.
 * @return Text by criterion id.
 */
export function toScoreInputs(scores: Record<string, number>): Record<string, string> {
  return Object.fromEntries(Object.entries(scores).map(([id, value]) => [id, String(value)]))
}
