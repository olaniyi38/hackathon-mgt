import OutlineLinkButton from "~/components/OutlineLinkButton"
import StatusPill, { type StatusPillTone } from "~/components/StatusPill"
import {
  ASSIGNMENT_STATUS_LABELS,
  getAssignmentActionLabel,
  getAssignmentStatus,
  type AssignmentStatus,
} from "~/features/judging/assignments"
import type { MyAssignment } from "~/services/judging"

import styles from "./styles.module.css"

const STATUS_TONES: Record<AssignmentStatus, StatusPillTone> = {
  scored: "info",
  in_progress: "info",
  not_started: "neutral",
}

interface AssignmentRowProps {
  row: MyAssignment
  isClosed: boolean
}

export default function AssignmentRow({ row, isClosed }: AssignmentRowProps) {
  const status = getAssignmentStatus(row.score)
  const actionLabel = getAssignmentActionLabel(status, isClosed)
  const projectName = row.submission.projectName || "Untitled project"

  return (
    <article className={styles.row}>
      <div className={styles.text}>
        <div className={styles.titleLine}>
          <h3 className={styles.project}>{projectName}</h3>
          <StatusPill tone={STATUS_TONES[status]}>{ASSIGNMENT_STATUS_LABELS[status]}</StatusPill>
        </div>
        <p className={styles.meta}>
          {row.teamName} · {row.trackName}
        </p>
      </div>
      <div className={styles.action}>
        <OutlineLinkButton to={`/assignments/${row.assignment.id}`} size="large">
          {actionLabel}
        </OutlineLinkButton>
      </div>
    </article>
  )
}
