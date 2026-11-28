import { format, parse } from "date-fns"

export const DEADLINE_HOUR_UTC = 17
const ISO_DATE_FORMAT = "yyyy-MM-dd"
const DEADLINE_LONG_FORMAT = "MMM d, yyyy 'at' h:mm a"
const DEADLINE_SHORT_FORMAT = "MMM d 'at' h:mm a"
const UTC_SUFFIX = " UTC"
const MS_PER_MINUTE = 60_000
const MINUTES_PER_HOUR = 60
const HOURS_PER_DAY = 24
const COUNTDOWN_SEPARATOR = " : "
const COUNTDOWN_PAD = 2

export interface CountdownParts {
  days: number
  hours: number
  minutes: number
  isPast: boolean
}

/**
 * Converts the UTC clock reading of a moment into a local Date so date-fns prints UTC values.
 * @param moment - Moment to read.
 * @return A Date whose local fields equal the UTC fields of `moment`.
 */
export function toUtcWallClock(moment: Date): Date {
  return new Date(
    moment.getUTCFullYear(),
    moment.getUTCMonth(),
    moment.getUTCDate(),
    moment.getUTCHours(),
    moment.getUTCMinutes(),
  )
}

/**
 * Finds the instant a deadline closes: 17:00 UTC on its date.
 * @param isoDate - ISO `yyyy-MM-dd` date.
 * @return The closing instant.
 */
export function getDeadlineInstant(isoDate: string): Date {
  const hour = String(DEADLINE_HOUR_UTC).padStart(2, "0")
  return new Date(`${isoDate}T${hour}:00:00.000Z`)
}

/**
 * Formats a deadline as "Oct 12, 2025 at 5:00 PM UTC".
 * @param isoDate - ISO `yyyy-MM-dd` date.
 * @return The formatted deadline.
 */
export function formatDeadline(isoDate: string): string {
  const wallClock = toUtcWallClock(getDeadlineInstant(isoDate))
  return `${format(wallClock, DEADLINE_LONG_FORMAT)}${UTC_SUFFIX}`
}

/**
 * Formats a deadline as "Oct 12 at 5:00 PM UTC".
 * @param isoDate - ISO `yyyy-MM-dd` date.
 * @return The formatted deadline without the year.
 */
export function formatDeadlineShort(isoDate: string): string {
  const wallClock = toUtcWallClock(getDeadlineInstant(isoDate))
  return `${format(wallClock, DEADLINE_SHORT_FORMAT)}${UTC_SUFFIX}`
}

/**
 * Formats a UTC timestamp as "Oct 10, 3:42 PM".
 * @param isoTimestamp - ISO timestamp.
 * @param pattern - date-fns pattern.
 * @return The formatted timestamp, in UTC.
 */
export function formatUtcTimestamp(isoTimestamp: string, pattern: string): string {
  return format(toUtcWallClock(new Date(isoTimestamp)), pattern)
}

/**
 * Splits the time until a target into days, hours and minutes.
 * @param target - Target instant.
 * @param now - Current moment.
 * @return Whole days, hours and minutes left (floored); all zero and `isPast` once reached.
 */
export function getCountdownParts(target: Date, now: Date): CountdownParts {
  const remainingMs = target.getTime() - now.getTime()

  if (remainingMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, isPast: true }
  }

  const totalMinutes = Math.floor(remainingMs / MS_PER_MINUTE)
  const minutes = totalMinutes % MINUTES_PER_HOUR
  const totalHours = Math.floor(totalMinutes / MINUTES_PER_HOUR)
  const hours = totalHours % HOURS_PER_DAY
  const days = Math.floor(totalHours / HOURS_PER_DAY)
  return { days, hours, minutes, isPast: false }
}

/**
 * Formats countdown parts as "03 : 08 : 24".
 * @param parts - Countdown parts.
 * @return The padded string.
 */
export function formatCountdown(parts: CountdownParts): string {
  return [parts.days, parts.hours, parts.minutes]
    .map((value) => String(value).padStart(COUNTDOWN_PAD, "0"))
    .join(COUNTDOWN_SEPARATOR)
}

/**
 * Describes countdown parts for screen readers.
 * @param parts - Countdown parts.
 * @return For example "3 days 8 hours 24 minutes left".
 */
export function describeCountdown(parts: CountdownParts): string {
  return `${parts.days} days ${parts.hours} hours ${parts.minutes} minutes left`
}

/**
 * Parses an ISO date string as a local date (for pickers and day maths).
 * @param isoDate - ISO `yyyy-MM-dd` date.
 * @return Local Date at midnight.
 */
export function parseIsoDate(isoDate: string): Date {
  return parse(isoDate, ISO_DATE_FORMAT, new Date())
}
