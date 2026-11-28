import type { ReactNode } from "react"

import styles from "./styles.module.css"

export type StatusPillTone = "neutral" | "success" | "info" | "warning"

interface StatusPillProps {
  tone: StatusPillTone
  children: ReactNode
  size?: "default" | "large"
}

export default function StatusPill({ tone, children, size = "default" }: StatusPillProps) {
  const sizeClassName = size === "large" ? styles.large : ""

  return <span className={`${styles.pill} ${styles[tone]} ${sizeClassName}`}>{children}</span>
}
