import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import styles from "./styles.module.css"

const EMPTY_ICON_SIZE = 24

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.iconTile}>
        <Icon size={EMPTY_ICON_SIZE} aria-hidden="true" />
      </span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
