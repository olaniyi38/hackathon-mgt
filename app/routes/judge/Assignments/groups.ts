import { getDeadlineInstant } from "~/features/events/deadlines"
import { isJudgingClosed } from "~/features/judging/assignments"
import type { MyAssignment } from "~/services/judging"

export interface EventAssignmentGroup {
  eventId: string
  eventName: string
  judgingDeadline: string | null
  isClosed: boolean
  rows: MyAssignment[]
}

/**
 * Groups assignment rows by event. Open events come first (in incoming deadline
 * order) so outstanding work is at the top; closed events follow.
 * @param rows - Rows already sorted by judging deadline.
 * @param now - Current moment.
 * @return One group per event with its closed state.
 */
export function groupByEvent(rows: MyAssignment[], now: Date): EventAssignmentGroup[] {
  const groups: EventAssignmentGroup[] = []

  for (const row of rows) {
    const existing = groups.find((group) => group.eventId === row.event.id)

    if (existing) {
      existing.rows.push(row)
      continue
    }

    groups.push({
      eventId: row.event.id,
      eventName: row.event.name,
      judgingDeadline: row.event.deadlines.judging,
      isClosed: isJudgingClosed(row.event, now),
      rows: [row],
    })
  }

  const openGroups = groups.filter((group) => !group.isClosed)
  const closedGroups = groups.filter((group) => group.isClosed)

  return [...openGroups, ...closedGroups]
}

/**
 * Picks the rows the progress card counts: open events only, so finished
 * events don't inflate the total. Falls back to every row once all are closed.
 * @param groups - Event groups.
 * @return Rows to count towards review progress.
 */
export function getProgressRows(groups: EventAssignmentGroup[]): MyAssignment[] {
  const openRows = groups.filter((group) => !group.isClosed).flatMap((group) => group.rows)
  const hasOpenRows = openRows.length > 0

  if (hasOpenRows) {
    return openRows
  }

  return groups.flatMap((group) => group.rows)
}

/**
 * Finds the earliest judging deadline among events that are still open.
 * @param groups - Event groups.
 * @return ISO date, or null when every event is closed or has no deadline.
 */
export function getEarliestOpenDeadline(groups: EventAssignmentGroup[]): string | null {
  const open = groups
    .filter((group) => !group.isClosed && group.judgingDeadline)
    .map((group) => group.judgingDeadline as string)
    .sort(
      (first, second) => getDeadlineInstant(first).getTime() - getDeadlineInstant(second).getTime(),
    )
  return open[0] ?? null
}
