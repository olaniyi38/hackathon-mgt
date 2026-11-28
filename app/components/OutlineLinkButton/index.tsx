import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router"

import styles from "./styles.module.css"

const ARROW_ICON_SIZE = 14

interface OutlineLinkButtonProps {
  to: string
  children: ReactNode
}

export default function OutlineLinkButton({ to, children }: OutlineLinkButtonProps) {
  return (
    <Link to={to} className={styles.button}>
      {children}
      <ArrowRight size={ARROW_ICON_SIZE} aria-hidden="true" />
    </Link>
  )
}
