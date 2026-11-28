import { Clock } from "lucide-react"

import {
  formatCountdown,
  formatDeadline,
  getCountdownParts,
  getDeadlineInstant,
} from "~/features/events/deadlines"

import styles from "./styles.module.css"

const ICON_SIZE = 20

interface DeadlineBannerProps {
  /** ISO date (yyyy-MM-dd) of the submissions deadline, or null when unset. */
  deadline: string | null
  now: Date
}

/**
 * Words the time left until the deadline.
 * @param days - Whole days remaining.
 * @return "Submission deadline in N days" or "today".
 */
function describeRemaining(days: number): string {
  if (days === 0) {
    return "Submission deadline today"
  }

  return days === 1 ? "Submission deadline in 1 day" : `Submission deadline in ${days} days`
}

export default function DeadlineBanner({ deadline, now }: DeadlineBannerProps) {
  if (!deadline) {
    return null
  }

  const parts = getCountdownParts(getDeadlineInstant(deadline), now)
  const title = parts.isPast ? "Submissions closed" : describeRemaining(parts.days)
  const subtitle = parts.isPast ? `Closed ${formatDeadline(deadline)}` : formatDeadline(deadline)

  return (
    <div className={styles.banner}>
      <span className={styles.tile}>
        <Clock size={ICON_SIZE} aria-hidden="true" />
      </span>
      <div className={styles.text}>
        <p className={styles.title}>{title}</p>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      {!parts.isPast && <span className={styles.chip}>{formatCountdown(parts)}</span>}
    </div>
  )
}
