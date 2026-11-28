import { Navigate, Outlet, useParams } from "react-router"

import QueryError from "~/components/QueryError"
import { getSetupPath, useEventQuery } from "~/hooks/useEvents"
import { useNow } from "~/hooks/useNow"
import { Skeleton } from "~/shadcn/ui/skeleton"

import NotFound from "../../shared/NotFound"
import EventHeaderCard from "./components/EventHeaderCard"
import styles from "./styles.module.css"

const LOAD_ERROR_MESSAGE = "We couldn't load this event."
const EVENT_NOT_FOUND_PATTERN = /not found/i

export default function EventWorkspace() {
  const { eventId } = useParams()
  const eventQuery = useEventQuery(eventId)
  const now = useNow()

  if (eventQuery.isPending) {
    return <Skeleton className={styles.skeleton} />
  }

  if (eventQuery.isError) {
    const isMissing = EVENT_NOT_FOUND_PATTERN.test(eventQuery.error.message)

    if (isMissing) {
      return <NotFound />
    }

    return (
      <QueryError
        message={LOAD_ERROR_MESSAGE}
        onRetry={() => {
          eventQuery.refetch()
        }}
      />
    )
  }

  const event = eventQuery.data

  if (!event.publishedAt) {
    return <Navigate to={getSetupPath(event.id, event.lastStep)} replace />
  }

  return (
    <div className={styles.workspace}>
      <EventHeaderCard event={event} now={now} />
      <Outlet context={{ event, now }} />
    </div>
  )
}
