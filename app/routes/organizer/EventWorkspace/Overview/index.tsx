import { getAttentionItems } from "~/features/events/attention"
import { useApplicationsQuery } from "~/hooks/useApplications"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { useTeamsQuery } from "~/hooks/useTeams"

import { useWorkspaceEvent } from "../context"
import AttentionList from "./components/AttentionList"
import CurrentStageCard from "./components/CurrentStageCard"
import DeadlineTimeline from "./components/DeadlineTimeline"
import EventLinkCard from "./components/EventLinkCard"
import styles from "./styles.module.css"

export default function Overview() {
  const { event, now } = useWorkspaceEvent()
  const applicationsQuery = useApplicationsQuery(event.id)
  const teamsQuery = useTeamsQuery(event.id)
  const submissionsQuery = useSubmissionsQuery(event.id)
  const isLoading =
    applicationsQuery.isPending || teamsQuery.isPending || submissionsQuery.isPending
  const items = getAttentionItems(
    event,
    applicationsQuery.data ?? [],
    teamsQuery.data ?? [],
    submissionsQuery.data ?? [],
    now,
  )

  return (
    <div className={styles.grid}>
      <div className={styles.main}>
        <AttentionList eventId={event.id} items={items} isLoading={isLoading} />
        <DeadlineTimeline event={event} now={now} />
      </div>
      <aside className={styles.side}>
        <EventLinkCard event={event} />
        <CurrentStageCard event={event} now={now} />
      </aside>
    </div>
  )
}
