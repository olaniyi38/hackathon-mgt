import { ChevronRight } from "lucide-react"
import { Link } from "react-router"

import StatusPill from "~/components/StatusPill"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { SUBMISSION_STATUS_LABELS } from "~/features/submissions/status"
import type { SubmissionStatus } from "~/features/submissions/types"

import { SUBMISSION_STATUS_TONES } from "../../../Teams/display"
import styles from "./styles.module.css"

const CHEVRON_SIZE = 18
const SUBMITTED_FORMAT = "MMM d, h:mm a"
const NOT_SUBMITTED = "Not submitted"
const NO_TRACK = "—"

export interface SubmissionRow {
  teamId: string
  teamName: string
  submissionId: string | null
  projectName: string
  trackId: string | null
  trackName: string | null
  submittedAt: string | null
  status: SubmissionStatus
  met: number
  total: number
}

interface SubmissionsTableProps {
  rows: SubmissionRow[]
  eventId: string
}

/**
 * Builds the detail link of a row.
 * @param eventId - Event id.
 * @param row - Row with a submission.
 * @return Route path to the submission detail.
 */
function getDetailPath(eventId: string, row: SubmissionRow): string {
  return `/events/${eventId}/submissions/${row.submissionId}`
}

/**
 * Formats the submitted moment of a row.
 * @param row - Table row.
 * @return Formatted timestamp or "Not submitted".
 */
function formatSubmitted(row: SubmissionRow): string {
  return row.submittedAt ? formatUtcTimestamp(row.submittedAt, SUBMITTED_FORMAT) : NOT_SUBMITTED
}

export default function SubmissionsTable({ rows, eventId }: SubmissionsTableProps) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Team / project</th>
            <th>Track</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Requirements</th>
            <th aria-label="Open" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const title = (
              <>
                <span className={styles.team}>{row.teamName}</span>
                <span className={styles.project}>{row.projectName}</span>
              </>
            )

            return (
              <tr key={row.teamId} className={row.submissionId ? styles.row : styles.rowStatic}>
                <td>
                  {row.submissionId ? (
                    <Link to={getDetailPath(eventId, row)} className={styles.titleLink}>
                      {title}
                    </Link>
                  ) : (
                    <div className={styles.titleLink}>{title}</div>
                  )}
                </td>
                <td className={styles.plain}>{row.trackName ?? NO_TRACK}</td>
                <td className={styles.plain}>{formatSubmitted(row)}</td>
                <td>
                  <StatusPill tone={SUBMISSION_STATUS_TONES[row.status]}>
                    {SUBMISSION_STATUS_LABELS[row.status]}
                  </StatusPill>
                </td>
                <td className={styles.plain}>
                  {row.met} / {row.total}
                </td>
                <td className={styles.chevron}>
                  {row.submissionId && <ChevronRight size={CHEVRON_SIZE} aria-hidden="true" />}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {rows.map((row) => {
          const content = (
            <>
              <span className={styles.team}>{row.teamName}</span>
              <span className={styles.project}>{row.projectName}</span>
              <span className={styles.pills}>
                <StatusPill tone={SUBMISSION_STATUS_TONES[row.status]}>
                  {SUBMISSION_STATUS_LABELS[row.status]}
                </StatusPill>
                <span className={styles.plain}>
                  {row.met} / {row.total} requirements
                </span>
              </span>
              <span className={styles.project}>
                {row.trackName ?? NO_TRACK} · {formatSubmitted(row)}
              </span>
            </>
          )

          return (
            <li key={row.teamId}>
              {row.submissionId ? (
                <Link to={getDetailPath(eventId, row)} className={styles.card}>
                  {content}
                </Link>
              ) : (
                <div className={styles.card}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
