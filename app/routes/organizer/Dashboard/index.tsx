import { useState } from "react"
import { Calendar, ClipboardList, Clock, Plus, Users } from "lucide-react"

import InviteDialog from "~/components/InviteDialog"
import PageHeader from "~/components/PageHeader"
import QueryError from "~/components/QueryError"
import { canManageWorkspace } from "~/features/people/permissions"
import { useSession } from "~/context/SessionContext"
import { useDashboardQuery } from "~/hooks/useDashboard"
import { useCreateEvent } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"
import { Skeleton } from "~/shadcn/ui/skeleton"

import AttentionCard from "./components/AttentionCard"
import PeopleCard from "./components/PeopleCard"
import QuickActions from "./components/QuickActions"
import RecentEvents from "./components/RecentEvents"
import StatCard from "./components/StatCard"
import styles from "./styles.module.css"

const FALLBACK_NAME = "there"
const STAT_PLACEHOLDER_COUNT = 4
const STAT_PLACEHOLDER_KEYS = Array.from(
  { length: STAT_PLACEHOLDER_COUNT },
  (_, index) => `stat-${index}`,
)

export default function Dashboard() {
  const session = useSession()
  const dashboardQuery = useDashboardQuery()
  const createEvent = useCreateEvent()
  const [inviteOpen, setInviteOpen] = useState(false)
  const firstName = session.currentUser?.name.split(" ")[0] ?? FALLBACK_NAME
  const summary = dashboardQuery.data
  const canManage = canManageWorkspace(session.role)

  const handleCreate = () => {
    createEvent.mutate()
  }

  const handleOpenInvite = () => {
    setInviteOpen(true)
  }

  const handleRetry = () => {
    dashboardQuery.refetch()
  }

  const createButton = (
    <Button
      type="button"
      className={styles.create}
      onClick={handleCreate}
      disabled={createEvent.isPending}>
      <Plus size={18} aria-hidden="true" />
      Create event
    </Button>
  )

  let content
  if (dashboardQuery.isError) {
    content = <QueryError message="We couldn't load the dashboard." onRetry={handleRetry} />
  } else if (!summary) {
    content = (
      <>
        <div className={styles.stats}>
          {STAT_PLACEHOLDER_KEYS.map((key) => (
            <Skeleton key={key} className={styles.statSkeleton} />
          ))}
        </div>
        <div className={styles.row}>
          <Skeleton className={styles.cardSkeleton} />
          <Skeleton className={styles.cardSkeleton} />
        </div>
        <Skeleton className={styles.wideSkeleton} />
      </>
    )
  } else {
    content = (
      <>
        <div className={styles.stats}>
          <StatCard label="Total events" value={summary.totalEvents} icon={Calendar} />
          <StatCard label="Active organizers" value={summary.activeOrganizers} icon={Users} />
          <StatCard label="Judges" value={summary.judges} icon={ClipboardList} />
          <StatCard label="Pending invitations" value={summary.pendingInvitations} icon={Clock} />
        </div>
        <div className={styles.row}>
          <AttentionCard entries={summary.attention} />
          <PeopleCard members={summary.recentPeople} canManageWorkspace={canManage} />
        </div>
        <QuickActions
          onCreateEvent={handleCreate}
          onInvitePerson={handleOpenInvite}
          isCreating={createEvent.isPending}
          canManageWorkspace={canManage}
        />
        <RecentEvents events={summary.recentEvents} />
      </>
    )
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Here's what's happening across your company."
        action={createButton}
      />
      {content}
      {canManage && <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />}
    </div>
  )
}
