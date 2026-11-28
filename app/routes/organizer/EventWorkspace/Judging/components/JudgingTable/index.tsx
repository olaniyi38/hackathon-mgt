import InitialsAvatar from "~/components/Avatar"
import { Button } from "~/shadcn/ui/button"

import styles from "./styles.module.css"

const AVATAR_SIZE = 28
const MAX_AVATARS = 3
const NO_AVERAGE = "—"
const NO_JUDGES = "Unassigned"

export interface JudgingRow {
  submissionId: string
  teamName: string
  projectName: string
  judgeNames: string[]
  scoredCount: number
  assignedCount: number
  average: number | null
}

interface JudgingTableProps {
  rows: JudgingRow[]
  onAssign: (row: JudgingRow) => void
}

interface JudgeAvatarsProps {
  names: string[]
}

/**
 * Formats a row's average score.
 * @param row - Table row.
 * @return The average to one decimal, or a dash when unscored.
 */
function formatAverage(row: JudgingRow): string {
  return row.average === null ? NO_AVERAGE : row.average.toFixed(1)
}

function JudgeAvatars({ names }: JudgeAvatarsProps) {
  if (names.length === 0) {
    return <span className={styles.unassigned}>{NO_JUDGES}</span>
  }

  const visible = names.slice(0, MAX_AVATARS)
  const extra = names.length - visible.length

  return (
    <span className={styles.avatars}>
      {visible.map((name) => (
        <span key={name} className={styles.avatar} title={name}>
          <InitialsAvatar name={name} size={AVATAR_SIZE} />
        </span>
      ))}
      {extra > 0 && <span className={styles.extra}>+{extra}</span>}
    </span>
  )
}

export default function JudgingTable({ rows, onAssign }: JudgingTableProps) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Team / project</th>
            <th>Judges</th>
            <th>Scores in</th>
            <th>Average</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.submissionId}>
              <td>
                <div className={styles.title}>
                  <span className={styles.team}>{row.teamName}</span>
                  <span className={styles.project}>{row.projectName}</span>
                </div>
              </td>
              <td>
                <JudgeAvatars names={row.judgeNames} />
              </td>
              <td className={styles.plain}>
                {row.scoredCount}/{row.assignedCount}
              </td>
              <td className={styles.plain}>{formatAverage(row)}</td>
              <td className={styles.actions}>
                <Button type="button" variant="outline" size="sm" onClick={() => onAssign(row)}>
                  Assign
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {rows.map((row) => (
          <li key={row.submissionId} className={styles.card}>
            <div className={styles.title}>
              <span className={styles.team}>{row.teamName}</span>
              <span className={styles.project}>{row.projectName}</span>
            </div>
            <JudgeAvatars names={row.judgeNames} />
            <span className={styles.plain}>
              Scores in {row.scoredCount}/{row.assignedCount} · Average {formatAverage(row)}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={() => onAssign(row)}>
              Assign
            </Button>
          </li>
        ))}
      </ul>
    </>
  )
}
