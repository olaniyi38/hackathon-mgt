import type { ReactNode } from "react"

import styles from "./styles.module.css"

interface SetupCardProps {
  title: string
  description?: string
  /** Wraps the description at 260px, as the Event details cards do in the design. */
  narrowDescription?: boolean
  children: ReactNode
}

export default function SetupCard({
  title,
  description,
  narrowDescription,
  children,
}: SetupCardProps) {
  const descriptionClassName = narrowDescription
    ? `${styles.description} ${styles.narrow}`
    : styles.description

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        {description && <p className={descriptionClassName}>{description}</p>}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  )
}
