import type { ReactNode } from "react"

import styles from "./styles.module.css"

interface WorkspaceCardProps {
  title: string
  description?: string
  action?: ReactNode
  children?: ReactNode
}

export default function WorkspaceCard({
  title,
  description,
  action,
  children,
}: WorkspaceCardProps) {
  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>{title}</h2>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {action && <div className={styles.action}>{action}</div>}
      </header>
      {children}
    </section>
  )
}
