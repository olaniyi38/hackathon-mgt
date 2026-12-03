import { useCallback, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link } from "react-router"
import StatusPill from "~/components/StatusPill"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { participantKeys, participantPaths } from "~/features/participant/routes"
import {
  listParticipantNotifications,
  markParticipantNotificationsRead,
} from "~/services/participant/notifications"
import { Button } from "~/shadcn/ui/button"
import styles from "../../workspace/styles.module.css"

export default function ParticipantNotifications() {
  const client = useQueryClient()
  const [eventFilter, setEventFilter] = useState("")
  const query = useQuery({
    queryKey: participantKeys.notifications,
    queryFn: listParticipantNotifications,
  })
  const mark = useMutation({
    mutationFn: markParticipantNotificationsRead,
    onSuccess: () => client.invalidateQueries({ queryKey: participantKeys.notifications }),
  })
  const entries = query.data ?? []
  const events = new Map(entries.map(({ eventId, eventName }) => [eventId, eventName]))
  const visible = entries.filter(({ eventId }) => !eventFilter || eventId === eventFilter)
  const handleFilter = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      setEventFilter(event.target.value)
    },
    [setEventFilter],
  )
  const handleAll = useCallback(() => {
    mark.mutate(undefined)
  }, [mark])

  return (
    <main className={styles.page}>
      <Link className={styles.back} to={participantPaths.switcher}>
        ← All hackathons
      </Link>
      <h1>Notifications</h1>
      <div className={styles.row}>
        <label className={styles.field}>
          Filter by hackathon
          <select value={eventFilter} onChange={handleFilter}>
            <option value="">All hackathons</option>
            {[...events].map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <Button
          type="button"
          variant="outline"
          onClick={handleAll}
          disabled={mark.isPending || !entries.some(({ read }) => !read)}>
          Mark all as read
        </Button>
      </div>
      {query.isPending && <p role="status">Loading notifications…</p>}
      {query.isError && <p role="alert">Couldn't load notifications.</p>}
      {mark.isError && <p role="alert">{mark.error.message}</p>}
      {!query.isPending && !query.isError && visible.length === 0 && (
        <p className={styles.card}>You have no notifications here yet.</p>
      )}
      <ul className={styles.inbox}>
        {visible.map((entry) => (
          <li key={entry.id} className={`${styles.card} ${entry.read ? "" : styles.unread}`}>
            <div className={styles.row}>
              <h2>{entry.title}</h2>
              {!entry.read && <StatusPill tone="info">Unread</StatusPill>}
            </div>
            <p>{entry.detail}</p>
            <p className={styles.muted}>
              {entry.eventName} · {formatUtcTimestamp(entry.occurredAt, "MMM d, yyyy")}
            </p>
            <div className={styles.actions}>
              <Link
                className={styles.inboxLink}
                to={entry.href}
                onClick={() => {
                  if (!entry.read) mark.mutate([entry.id])
                }}>
                Open update
              </Link>
              {!entry.read && (
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => mark.mutate([entry.id])}
                  disabled={mark.isPending}>
                  Mark as read
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
