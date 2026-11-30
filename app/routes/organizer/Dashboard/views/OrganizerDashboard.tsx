import { Calendar, Clock, Plus, TriangleAlert, Users } from "lucide-react"

import PageHeader from "~/components/PageHeader"
import QueryError from "~/components/QueryError"
import { useSession } from "~/context/SessionContext"
import { formatSubmissionsDue } from "~/features/events/organizerDashboard"
import { useOrganizerDashboardQuery } from "~/hooks/useDashboard"
import { useCreateEvent } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"
import { Skeleton } from "~/shadcn/ui/skeleton"

import OrganizerAttentionCard from "../components/OrganizerAttentionCard"
import RecentEvents from "../components/RecentEvents"
import StatCard from "../components/StatCard"
import { getFirstName } from "../greeting"
import styles from "../styles.module.css"

const STAT_PLACEHOLDER_COUNT = 4
const STAT_PLACEHOLDER_KEYS = Array.from(
  { length: STAT_PLACEHOLDER_COUNT },
  (_, index) => `stat-${index}`,
)

export default function OrganizerDashboard() {
  const session = useSession()
  const dashboardQuery = useOrganizerDashboardQuery()
  const createEvent = useCreateEvent()
  const firstName = getFirstName(session.currentUser?.name)
  const dashboard = dashboardQuery.data

  const handleCreate = () => {
    createEvent.mutate()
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
  } else if (!dashboard) {
    content = (
      <>
        <div className={styles.stats}>
          {STAT_PLACEHOLDER_KEYS.map((key) => (
            <Skeleton key={key} className={styles.statSkeleton} />
          ))}
        </div>
        <Skeleton className={styles.cardSkeleton} />
        <Skeleton className={styles.wideSkeleton} />
      </>
    )
  } else {
    const submissionsDue = formatSubmissionsDue(dashboard.stats.submissionsDueDays)

    content = (
      <>
        <div className={styles.stats}>
          <StatCard label="Events" value={dashboard.stats.events} icon={Calendar} />
          <StatCard
            label="Applicants waiting"
            value={dashboard.stats.applicantsWaiting}
            icon={Users}
          />
          <StatCard
            label="Teams incomplete"
            value={dashboard.stats.teamsIncomplete}
            icon={TriangleAlert}
          />
          <StatCard label="Submissions due" value={submissionsDue} icon={Clock} />
        </div>
        <OrganizerAttentionCard items={dashboard.attention} />
        <RecentEvents
          title="Your events"
          subtitle="The events you manage."
          density="comfortable"
          events={dashboard.yourEvents}
        />
      </>
    )
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Here's what needs your attention."
        action={createButton}
      />
      {content}
    </div>
  )
}
