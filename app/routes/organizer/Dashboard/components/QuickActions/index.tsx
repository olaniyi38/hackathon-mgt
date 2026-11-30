import { Building, Plus, Users } from "lucide-react"
import { Link } from "react-router"

import { Button } from "~/shadcn/ui/button"

import styles from "./styles.module.css"

const ACTION_ICON_SIZE = 18

interface QuickActionsProps {
  onCreateEvent: () => void
  onInvitePerson: () => void
  isCreating: boolean
  canManageWorkspace: boolean
}

export default function QuickActions({
  onCreateEvent,
  onInvitePerson,
  isCreating,
  canManageWorkspace,
}: QuickActionsProps) {
  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Quick actions</h2>
      <div className={styles.actions}>
        <Button
          type="button"
          className={styles.primary}
          onClick={onCreateEvent}
          disabled={isCreating}>
          <Plus size={ACTION_ICON_SIZE} aria-hidden="true" />
          Create event
        </Button>
        {canManageWorkspace && (
          <button type="button" className={styles.blueOutline} onClick={onInvitePerson}>
            <Users size={ACTION_ICON_SIZE} aria-hidden="true" />
            Invite person
          </button>
        )}
        {canManageWorkspace && (
          <Link to="/company-settings" className={styles.greyOutline}>
            <Building size={ACTION_ICON_SIZE} aria-hidden="true" />
            Company settings
          </Link>
        )}
      </div>
    </section>
  )
}
