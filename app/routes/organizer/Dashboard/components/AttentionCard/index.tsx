import OutlineLinkButton from "~/components/OutlineLinkButton"
import type { AttentionEntry } from "~/services/dashboard"

import styles from "./styles.module.css"

interface AttentionCardProps {
  entries: AttentionEntry[]
}

export default function AttentionCard({ entries }: AttentionCardProps) {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Events needing attention</h2>
      <p className={styles.subtitle}>A few useful next steps, in one place.</p>
      {entries.length === 0 ? (
        <p className={styles.empty}>You're all caught up.</p>
      ) : (
        <ul className={styles.list}>
          {entries.map((entry) => (
            <li key={entry.eventId} className={styles.row}>
              <span className={styles.text}>
                {entry.eventName}: {entry.pendingCount} applications waiting for review
              </span>
              <OutlineLinkButton to={`/events/${entry.eventId}/applicants?status=pending`}>
                Review applicants
              </OutlineLinkButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
