import { format, parse } from "date-fns"

import type { EventFormat, HackathonEvent } from "./types"

export const DATES_NOT_SET_LABEL = "Dates not set"
const ISO_DATE_FORMAT = "yyyy-MM-dd"
const START_FORMAT = "MMM d"
const END_FORMAT = "MMM d, yyyy"
const RANGE_SEPARATOR = " – "

/**
 * Formats an event's date range as "MMM d – MMM d, yyyy".
 * @param event - Event whose dates to show.
 * @return The range, or "Dates not set" when either date is missing.
 */
export function formatEventDates(event: Pick<HackathonEvent, "startDate" | "endDate">): string {
  if (!event.startDate || !event.endDate) {
    return DATES_NOT_SET_LABEL
  }

  const start = parse(event.startDate, ISO_DATE_FORMAT, new Date())
  const end = parse(event.endDate, ISO_DATE_FORMAT, new Date())
  return `${format(start, START_FORMAT)}${RANGE_SEPARATOR}${format(end, END_FORMAT)}`
}

export const DATE_NOT_SET_LABEL = "Not set"
const LONG_DATE_FORMAT = "MMM d, yyyy"

export const EVENT_FORMAT_LABELS: Record<EventFormat, string> = {
  online: "Online",
  in_person: "In person",
  hybrid: "Hybrid",
}

export const EVENT_FORMAT_OPTIONS = (Object.keys(EVENT_FORMAT_LABELS) as EventFormat[]).map(
  (value) => ({ value, label: EVENT_FORMAT_LABELS[value] }),
)

/**
 * Formats an ISO date as "MMM d, yyyy".
 * @param value - ISO `yyyy-MM-dd` date, or null.
 * @return The formatted date, or "Not set" when missing.
 */
export function formatLongDate(value: string | null): string {
  if (!value) {
    return DATE_NOT_SET_LABEL
  }

  return format(parse(value, ISO_DATE_FORMAT, new Date()), LONG_DATE_FORMAT)
}

const SHORT_DATE_FORMAT = "MMM d"

/**
 * Formats an ISO date as "MMM d".
 * @param value - ISO `yyyy-MM-dd` date, or null.
 * @return The formatted date, or "Not set" when missing.
 */
export function formatShortDate(value: string | null): string {
  if (!value) {
    return DATE_NOT_SET_LABEL
  }

  return format(parse(value, ISO_DATE_FORMAT, new Date()), SHORT_DATE_FORMAT)
}

/**
 * Formats an event's date range as "MMM d – MMM d" (no year).
 * @param event - Event whose dates to show.
 * @return The range, or "Dates not set" when either date is missing.
 */
export function formatShortEventDates(
  event: Pick<HackathonEvent, "startDate" | "endDate">,
): string {
  if (!event.startDate || !event.endDate) {
    return DATES_NOT_SET_LABEL
  }

  return `${formatShortDate(event.startDate)}${RANGE_SEPARATOR}${formatShortDate(event.endDate)}`
}
