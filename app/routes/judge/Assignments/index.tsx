import { ClipboardList } from "lucide-react"

import EmptyState from "~/components/EmptyState"
import QueryError from "~/components/QueryError"
import { formatUtcTimestamp, getDeadlineInstant } from "~/features/events/deadlines"
import { getJudgeProgress } from "~/features/judging/assignments"
import { useNow } from "~/hooks/useNow"
import { useMyAssignmentsQuery } from "~/hooks/useJudging"
import { Skeleton } from "~/shadcn/ui/skeleton"

import { useJudgeId } from "../useJudgeId"
import AssignmentRow from "./components/AssignmentRow"
import ReviewProgressCard from "./components/ReviewProgressCard"
import { getEarliestOpenDeadline, getProgressRows, groupByEvent } from "./groups"
import styles from "./styles.module.css"

const SUBTITLE_LEAD = "Thoughtful reviews make a difference."
const SUBTITLE_CLOSED = `${SUBTITLE_LEAD} Judging has closed.`
const DEADLINE_DATE_FORMAT = "MMM d, yyyy"

/**
 * Builds the page subtitle from the earliest open deadline.
 * @param deadline - ISO date of the earliest open deadline, or null.
 * @return The subtitle text.
 */
function buildSubtitle(deadline: string | null): string {
  if (!deadline) {
    return SUBTITLE_CLOSED
  }

  const instant = getDeadlineInstant(deadline).toISOString()
  const dateText = formatUtcTimestamp(instant, DEADLINE_DATE_FORMAT)
  return `${SUBTITLE_LEAD} Judging ends ${dateText} at 5:00 PM UTC.`
}

export default function Assignments() {
  const judgeId = useJudgeId()
  const now = useNow()
  const assignmentsQuery = useMyAssignmentsQuery(judgeId)

  const handleRetry = () => {
    assignmentsQuery.refetch()
  }

  if (assignmentsQuery.isPending) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>My assignments</h1>
        <Skeleton className={styles.skeleton} />
      </div>
    )
  }

  if (assignmentsQuery.isError) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>My assignments</h1>
        <QueryError message="We couldn't load your assignments." onRetry={handleRetry} />
      </div>
    )
  }

  const rows = assignmentsQuery.data
  const groups = groupByEvent(rows, now)
  const showGroupHeadings = groups.length > 1
  const progressRows = getProgressRows(groups)
  const progress = getJudgeProgress(progressRows.map((row) => row.score))
  const subtitle = buildSubtitle(getEarliestOpenDeadline(groups))

  if (rows.length === 0) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>My assignments</h1>
        <EmptyState
          icon={ClipboardList}
          title="No assignments yet"
          description="Organizers will assign submissions to you. Check back soon."
        />
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>My assignments</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>
      <ReviewProgressCard progress={progress} />
      {groups.map((group) => {
        const deadlineText = group.isClosed
          ? "Judging closed"
          : `Judging ends ${formatUtcTimestamp(getDeadlineInstant(group.judgingDeadline ?? "").toISOString(), DEADLINE_DATE_FORMAT)}`

        return (
          <section key={group.eventId} className={styles.group}>
            {showGroupHeadings && (
              <div className={styles.groupHead}>
                <h2 className={styles.groupName}>{group.eventName}</h2>
                <span className={styles.groupDeadline}>{deadlineText}</span>
              </div>
            )}
            {group.rows.map((row) => (
              <AssignmentRow key={row.assignment.id} row={row} isClosed={group.isClosed} />
            ))}
          </section>
        )
      })}
    </div>
  )
}
