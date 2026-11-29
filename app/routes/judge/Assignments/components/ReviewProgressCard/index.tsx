import StatusPill from "~/components/StatusPill"
import type { JudgeProgress } from "~/features/judging/assignments"

import styles from "./styles.module.css"

const PROGRESS_HINT = "Save drafts as you go. Submitted scores can be edited until the deadline."
const PERCENT = 100

interface ReviewProgressCardProps {
  progress: JudgeProgress
}

export default function ReviewProgressCard({ progress }: ReviewProgressCardProps) {
  const percent = progress.total > 0 ? Math.round((progress.scored / progress.total) * PERCENT) : 0

  return (
    <section className={styles.card} aria-labelledby="review-progress-title">
      <div className={styles.head}>
        <h2 id="review-progress-title" className={styles.title}>
          Your review progress
        </h2>
        <StatusPill tone="info">
          {progress.scored} of {progress.total} scored
        </StatusPill>
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label="Review progress"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.scored}>
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
      <p className={styles.hint}>{PROGRESS_HINT}</p>
    </section>
  )
}
