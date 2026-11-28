import { TriangleAlert } from "lucide-react"

import OutlineLinkButton from "~/components/OutlineLinkButton"
import type { AttentionItem } from "~/features/events/attention"
import { Skeleton } from "~/shadcn/ui/skeleton"

import styles from "./styles.module.css"

const ICON_SIZE = 20
const ALL_CLEAR_MESSAGE = "You're all caught up. Nothing needs your attention right now."

interface AttentionListProps {
  eventId: string
  items: AttentionItem[]
  isLoading: boolean
}

export default function AttentionList({ eventId, items, isLoading }: AttentionListProps) {
  const isEmpty = !isLoading && items.length === 0

  return (
    <section className={styles.card} aria-labelledby="attention-title">
      <header className={styles.header}>
        <span className={styles.iconTile}>
          <TriangleAlert size={ICON_SIZE} aria-hidden="true" />
        </span>
        <div>
          <h2 id="attention-title" className={styles.title}>
            Needs your attention
          </h2>
          <p className={styles.subtitle}>Work through these next steps to stay on track.</p>
        </div>
      </header>
      {isLoading && <Skeleton className={styles.skeleton} />}
      {isEmpty && <p className={styles.empty}>{ALL_CLEAR_MESSAGE}</p>}
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.row}>
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.text}>{item.text}</span>
            <OutlineLinkButton to={`/events/${eventId}/${item.to}`} size="large">
              {item.actionLabel}
            </OutlineLinkButton>
          </li>
        ))}
      </ul>
    </section>
  )
}
