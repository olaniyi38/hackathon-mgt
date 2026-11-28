import { formatShortDate } from "~/features/events/format"
import { getEventPhase, type EventPhase, TIMELINE_MILESTONES } from "~/features/events/phase"
import type { HackathonEvent } from "~/features/events/types"

import styles from "./styles.module.css"

const PHASE_SUBJECTS: Record<EventPhase, string> = {
  draft: "draft",
  applications_open: "applications",
  submissions_open: "submissions",
  judging: "judging",
  results_pending: "results review",
  results_announced: "results",
}

interface DeadlineTimelineProps {
  event: HackathonEvent
  now: Date
}

export default function DeadlineTimeline({ event, now }: DeadlineTimelineProps) {
  const phase = getEventPhase(event, now)
  const phaseSentence = `The event is currently in ${PHASE_SUBJECTS[phase]}.`

  return (
    <section className={styles.card} aria-labelledby="deadlines-title">
      <h2 id="deadlines-title" className={styles.title}>
        Key deadlines
      </h2>
      <p className={styles.subtitle}>{phaseSentence}</p>
      <ol className={styles.timeline}>
        {TIMELINE_MILESTONES.map((milestone) => {
          const isCurrent = milestone.phase === phase
          const stateClass = isCurrent ? styles.current : ""

          return (
            <li key={milestone.key} className={`${styles.step} ${stateClass}`}>
              <span className={styles.dot} aria-hidden="true" />
              <span className={styles.label}>{milestone.label}</span>
              <span className={styles.date}>{formatShortDate(event.deadlines[milestone.key])}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
