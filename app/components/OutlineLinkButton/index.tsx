import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { Link } from "react-router"

import styles from "./styles.module.css"

const ARROW_ICON_SIZE = 14
const LARGE_ARROW_ICON_SIZE = 18

type OutlineLinkButtonSize = "default" | "large"

interface OutlineLinkButtonProps {
  to: string
  children: ReactNode
  size?: OutlineLinkButtonSize
}

export default function OutlineLinkButton({
  to,
  children,
  size = "default",
}: OutlineLinkButtonProps) {
  const isLarge = size === "large"
  const className = isLarge ? `${styles.button} ${styles.large}` : styles.button
  const iconSize = isLarge ? LARGE_ARROW_ICON_SIZE : ARROW_ICON_SIZE

  return (
    <Link to={to} className={className}>
      {children}
      <ArrowRight size={iconSize} aria-hidden="true" />
    </Link>
  )
}
