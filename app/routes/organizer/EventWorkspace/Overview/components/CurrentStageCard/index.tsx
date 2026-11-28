import { Clock } from "lucide-react"

import { formatDeadlineShort } from "~/features/events/deadlines"
import { getCurrentMilestone } from "~/features/events/phase"
import type { HackathonEvent } from "~/features/events/types"

import styles from "./styles.module.css"

const ICON_SIZE = 22
const NO_DEADLINE_LABEL = "No closing date"

interface CurrentStageCardProps {
  event: HackathonEvent
  now: Date
}

export default function CurrentStageCard({ event, now }: CurrentStageCardProps) {
  const milestone = getCurrentMilestone(event, now)
  const closesLabel = milestone.closesAt
    ? `Closes ${formatDeadlineShort(milestone.closesAt)}`
    : NO_DEADLINE_LABEL

  return (
    <section className={styles.card} aria-label="Current stage">
      <h2 className={styles.eyebrow}>Current stage</h2>
      <div className={styles.row}>
        <span className={styles.iconTile}>
          <Clock size={ICON_SIZE} aria-hidden="true" />
        </span>
        <div>
          <p className={styles.stage}>{milestone.label}</p>
          <p className={styles.closes}>{closesLabel}</p>
        </div>
      </div>
    </section>
  )
}
