import OutlineLinkButton from "~/components/OutlineLinkButton"
import type { OrganizerAttentionItem } from "~/features/events/organizerDashboard"

import styles from "./styles.module.css"

interface OrganizerAttentionCardProps {
  items: OrganizerAttentionItem[]
}

export default function OrganizerAttentionCard({ items }: OrganizerAttentionCardProps) {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Needs your attention</h2>
      <p className={styles.subtitle}>A few useful next steps, in one place.</p>
      {items.length === 0 ? (
        <p className={styles.empty}>You're all caught up.</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.kind} className={styles.row}>
              <span className={styles.text}>{item.text}</span>
              <div className={styles.action}>
                <OutlineLinkButton to={item.to}>{item.actionLabel}</OutlineLinkButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
