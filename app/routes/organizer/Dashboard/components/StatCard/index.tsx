import type { LucideIcon } from "lucide-react"

import styles from "./styles.module.css"

const STAT_ICON_SIZE = 20

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
}

export default function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <Icon size={STAT_ICON_SIZE} className={styles.icon} aria-hidden="true" />
      </div>
      <span className={styles.value}>{value}</span>
    </div>
  )
}
