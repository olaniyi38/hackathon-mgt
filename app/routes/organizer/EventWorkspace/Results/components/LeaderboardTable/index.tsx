import styles from "./styles.module.css"

const MEDAL_CLASSES = [styles.gold, styles.silver, styles.bronze]
const MEDAL_RANKS = MEDAL_CLASSES.length

export interface LeaderboardRow {
  submissionId: string
  teamName: string
  projectName: string
  trackName: string
  average: number | null
  scoredCount: number
  assignedCount: number
}

interface LeaderboardTableProps {
  rows: LeaderboardRow[]
}

interface RankBadgeProps {
  rank: number
}

/**
 * Formats a row's average out of 100.
 * @param row - Leaderboard row.
 * @return Text such as "84.5 / 100".
 */
function formatAverage(row: LeaderboardRow): string {
  return `${row.average?.toFixed(1)} / 100`
}

function RankBadge({ rank }: RankBadgeProps) {
  const medalClass = rank <= MEDAL_RANKS ? MEDAL_CLASSES[rank - 1] : styles.plainRank

  return <span className={`${styles.rank} ${medalClass}`}>{rank}</span>
}

export default function LeaderboardTable({ rows }: LeaderboardTableProps) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Team / project</th>
            <th>Track</th>
            <th>Average</th>
            <th>Judges scored</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.submissionId}>
              <td>
                <RankBadge rank={index + 1} />
              </td>
              <td>
                <div className={styles.title}>
                  <span className={styles.team}>{row.teamName}</span>
                  <span className={styles.project}>{row.projectName}</span>
                </div>
              </td>
              <td className={styles.plain}>{row.trackName}</td>
              <td className={styles.average}>{formatAverage(row)}</td>
              <td className={styles.plain}>
                {row.scoredCount}/{row.assignedCount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {rows.map((row, index) => (
          <li key={row.submissionId} className={styles.card}>
            <RankBadge rank={index + 1} />
            <div className={styles.cardBody}>
              <span className={styles.team}>{row.teamName}</span>
              <span className={styles.project}>{row.projectName}</span>
              <span className={styles.plain}>
                {row.trackName} · {row.scoredCount}/{row.assignedCount} judges scored
              </span>
            </div>
            <span className={styles.average}>{formatAverage(row)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
