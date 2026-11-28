import { ChevronRight } from "lucide-react"

import StatusPill from "~/components/StatusPill"
import { SUBMISSION_STATUS_LABELS } from "~/features/submissions/status"
import type { SubmissionStatus } from "~/features/submissions/types"
import { getJoinedCount, TEAM_STATUS_LABELS } from "~/features/teams/status"
import type { Team, TeamStatus } from "~/features/teams/types"

import { SUBMISSION_STATUS_TONES, TEAM_STATUS_TONES } from "../../display"
import styles from "./styles.module.css"

const CHEVRON_SIZE = 18

export interface TeamRow {
  team: Team
  status: TeamStatus
  submissionStatus: SubmissionStatus
}

interface TeamsTableProps {
  rows: TeamRow[]
  maxTeamSize: number
  onOpen: (teamId: string) => void
}

export default function TeamsTable({ rows, maxTeamSize, onOpen }: TeamsTableProps) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Team</th>
            <th>Members</th>
            <th>Team status</th>
            <th>Submission</th>
            <th aria-label="Open" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team.id} className={styles.row} onClick={() => onOpen(row.team.id)}>
              <td>
                <button type="button" className={styles.name}>
                  {row.team.name}
                </button>
              </td>
              <td className={styles.members}>
                {getJoinedCount(row.team)} / {maxTeamSize}
              </td>
              <td>
                <StatusPill tone={TEAM_STATUS_TONES[row.status]}>
                  {TEAM_STATUS_LABELS[row.status]}
                </StatusPill>
              </td>
              <td>
                <StatusPill tone={SUBMISSION_STATUS_TONES[row.submissionStatus]}>
                  {SUBMISSION_STATUS_LABELS[row.submissionStatus]}
                </StatusPill>
              </td>
              <td className={styles.chevron}>
                <ChevronRight size={CHEVRON_SIZE} aria-hidden="true" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {rows.map((row) => (
          <li key={row.team.id}>
            <button type="button" className={styles.card} onClick={() => onOpen(row.team.id)}>
              <span className={styles.name}>{row.team.name}</span>
              <span className={styles.members}>
                {getJoinedCount(row.team)} / {maxTeamSize} members
              </span>
              <span className={styles.pills}>
                <StatusPill tone={TEAM_STATUS_TONES[row.status]}>
                  {TEAM_STATUS_LABELS[row.status]}
                </StatusPill>
                <StatusPill tone={SUBMISSION_STATUS_TONES[row.submissionStatus]}>
                  {SUBMISSION_STATUS_LABELS[row.submissionStatus]}
                </StatusPill>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
