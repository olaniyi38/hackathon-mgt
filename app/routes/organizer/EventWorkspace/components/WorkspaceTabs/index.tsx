import { NavLink } from "react-router"

import { getWorkspacePath, WORKSPACE_TABS } from "../../tabs"
import styles from "./styles.module.css"

interface WorkspaceTabsProps {
  eventId: string
}

export default function WorkspaceTabs({ eventId }: WorkspaceTabsProps) {
  return (
    <nav className={styles.tabs} aria-label="Event sections">
      {WORKSPACE_TABS.map((tab) => {
        const isOverview = tab.segment === ""
        const path = getWorkspacePath(eventId, tab.segment)

        return (
          <NavLink key={tab.label} to={path} end={isOverview} className={styles.tab}>
            {tab.label}
          </NavLink>
        )
      })}
    </nav>
  )
}
