import { Ellipsis } from "lucide-react"
import { Link, useLocation } from "react-router"

import InitialsAvatar from "~/components/Avatar"
import { useSession } from "~/context/SessionContext"
import { ROLE_LABELS } from "~/features/people/types"

import AccountMenu from "../AccountMenu"
import { isNavigationItemActive, NAVIGATION_BY_ROLE } from "../../navigation"
import styles from "./styles.module.css"

const SIDEBAR_AVATAR_SIZE = 36
const BRAND_NAME = "Identiko"

interface SidebarProps {
  onNavigate?: () => void
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const session = useSession()
  const location = useLocation()
  const items = NAVIGATION_BY_ROLE[session.role]
  const userName = session.currentUser?.name ?? ""
  const roleLabel = ROLE_LABELS[session.role]

  return (
    <div className={styles.sidebar}>
      <Link to="/" className={styles.brand} onClick={onNavigate}>
        {BRAND_NAME}
      </Link>
      <nav className={styles.nav} aria-label="Main">
        {items.map((item) => {
          const isActive = isNavigationItemActive(location.pathname, item.path)
          const className = isActive ? styles.itemActive : styles.item
          const Icon = item.icon

          return (
            <Link
              key={item.path}
              to={item.path}
              className={className}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}>
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
      <div className={styles.footer}>
        <InitialsAvatar name={userName} size={SIDEBAR_AVATAR_SIZE} />
        <div className={styles.identity}>
          <span className={styles.userName}>{userName}</span>
          <span className={styles.userRole}>{roleLabel}</span>
        </div>
        <AccountMenu
          trigger={
            <button type="button" className={styles.more} aria-label="Account menu">
              <Ellipsis size={20} aria-hidden="true" />
            </button>
          }
          side="top"
        />
      </div>
    </div>
  )
}
