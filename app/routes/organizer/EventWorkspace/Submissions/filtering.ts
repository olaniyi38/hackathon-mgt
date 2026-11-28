import type { SubmissionStatus } from "~/features/submissions/types"

import type { SubmissionRow } from "./components/SubmissionsTable"

export const FILTER_ALL = "all"

export type SubmissionStatusFilter = SubmissionStatus | typeof FILTER_ALL

const STATUS_VALUES: SubmissionStatus[] = ["not_started", "draft", "submitted", "late"]

/**
 * Reads the status filter from a URL parameter.
 * @param value - Raw query value.
 * @return A valid submission status, or "all".
 */
export function parseSubmissionStatusFilter(value: string | null): SubmissionStatusFilter {
  const match = STATUS_VALUES.find((status) => status === value)
  return match ?? FILTER_ALL
}

/**
 * Filters submission rows by status and track.
 * @param rows - All rows.
 * @param status - Status filter, or "all".
 * @param trackId - Track id, or "all".
 * @return Rows matching both filters.
 */
export function filterSubmissionRows(
  rows: SubmissionRow[],
  status: SubmissionStatusFilter,
  trackId: string,
): SubmissionRow[] {
  return rows.filter((row) => {
    const statusMatches = status === FILTER_ALL || row.status === status
    const trackMatches = trackId === FILTER_ALL || row.trackId === trackId
    return statusMatches && trackMatches
  })
}
