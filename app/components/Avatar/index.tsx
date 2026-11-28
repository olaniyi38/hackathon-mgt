import type { CSSProperties } from "react"

import { getInitials } from "~/util/initials"

import styles from "./styles.module.css"

const INITIALS_FONT_RATIO = 0.36

interface InitialsAvatarProps {
  name: string
  size: number
}

export default function InitialsAvatar({ name, size }: InitialsAvatarProps) {
  const initials = getInitials(name)
  const sizeStyle: CSSProperties = {
    width: size,
    height: size,
    fontSize: Math.round(size * INITIALS_FONT_RATIO),
  }

  return (
    <span className={styles.avatar} style={sizeStyle} aria-hidden="true">
      {initials}
    </span>
  )
}
