import { format } from "date-fns"

const APPLIED_FORMAT = "MMM d, yyyy"
const DATE_TIME_FORMAT = "MMM d, yyyy 'at' h:mm a"

/**
 * Formats an ISO timestamp as a long date.
 * @param isoTimestamp - ISO timestamp.
 * @return For example "Sep 4, 2025".
 */
export function formatApplied(isoTimestamp: string): string {
  return format(new Date(isoTimestamp), APPLIED_FORMAT)
}

/**
 * Formats an ISO timestamp as date and time.
 * @param isoTimestamp - ISO timestamp.
 * @return For example "Sep 4, 2025 at 3:42 PM".
 */
export function formatDateTime(isoTimestamp: string): string {
  return format(new Date(isoTimestamp), DATE_TIME_FORMAT)
}
