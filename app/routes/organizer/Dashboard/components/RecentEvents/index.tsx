import { ArrowRight } from "lucide-react"
import { Link } from "react-router"

import OutlineLinkButton from "~/components/OutlineLinkButton"
import StatusPill from "~/components/StatusPill"
import { formatEventDates } from "~/features/events/format"
import { EVENT_STATUS_LABELS, EVENT_STATUS_TONES, getEventStatus } from "~/features/events/status"
import type { HackathonEvent } from "~/features/events/types"

import { getEventAction } from "../../../Events/eventActions"
import styles from "./styles.module.css"

const ARROW_ICON_SIZE = 14

type RecentEventsDensity = "compact" | "comfortable"

interface RecentEventsProps {
  title: string
  subtitle: string
  events: HackathonEvent[]
  density?: RecentEventsDensity
}

export default function RecentEvents({
  title,
  subtitle,
  events,
  density = "compact",
}: RecentEventsProps) {
  const now = new Date()
  const cardClassName =
    density === "comfortable" ? `${styles.card} ${styles.comfortable}` : styles.card
  const rows = events.map((event) => {
    const status = getEventStatus(event, now)
    return { event, status, action: getEventAction(event, status) }
  })

  return (
    <section className={cardClassName}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.subtitle}>{subtitle}</p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Event name</th>
            <th>Status</th>
            <th>Dates</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ event, status, action }) => (
            <tr key={event.id}>
              <td>
                <Link to={action.to} className={styles.name}>
                  {event.name}
                </Link>
              </td>
              <td>
                <StatusPill tone={EVENT_STATUS_TONES[status]}>
                  {EVENT_STATUS_LABELS[status]}
                </StatusPill>
              </td>
              <td className={styles.dates}>{formatEventDates(event)}</td>
              <td>
                <OutlineLinkButton to={action.to}>{action.label}</OutlineLinkButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {rows.map(({ event, status, action }) => (
          <li key={event.id} className={styles.mobileCard}>
            <div className={styles.mobileTop}>
              <Link to={action.to} className={styles.name}>
                {event.name}
              </Link>
              <StatusPill tone={EVENT_STATUS_TONES[status]}>
                {EVENT_STATUS_LABELS[status]}
              </StatusPill>
            </div>
            <span className={styles.dates}>{formatEventDates(event)}</span>
            <Link to={action.to} className={styles.mobileAction}>
              {action.label}
              <ArrowRight size={ARROW_ICON_SIZE} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.footer}>
        <OutlineLinkButton to="/events">View all events</OutlineLinkButton>
      </div>
    </section>
  )
}
