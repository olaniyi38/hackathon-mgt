import { ArrowRight, Calendar } from "lucide-react"
import { Link } from "react-router"

import StatusPill from "~/components/StatusPill"
import { formatEventDates } from "~/features/events/format"
import { EVENT_STATUS_LABELS, EVENT_STATUS_TONES } from "~/features/events/status"

import { getEventAction, type EventWithStatus } from "../../eventActions"
import styles from "./styles.module.css"

const TILE_ICON_SIZE = 20
const ARROW_ICON_SIZE = 14

interface EventsTableProps {
  entries: EventWithStatus[]
}

export default function EventsTable({ entries }: EventsTableProps) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.nameHead}>Event name</th>
            <th>Status</th>
            <th>Dates</th>
            <th className={styles.actionHead}>Action</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ event, status }) => {
            const action = getEventAction(event, status)
            const tileClassName = status === "draft" ? styles.tileDraft : styles.tile

            return (
              <tr key={event.id}>
                <td>
                  <div className={styles.nameCell}>
                    <span className={tileClassName}>
                      <Calendar size={TILE_ICON_SIZE} aria-hidden="true" />
                    </span>
                    <span className={styles.name}>{event.name}</span>
                  </div>
                </td>
                <td>
                  <StatusPill tone={EVENT_STATUS_TONES[status]}>
                    {EVENT_STATUS_LABELS[status]}
                  </StatusPill>
                </td>
                <td className={styles.dates}>{formatEventDates(event)}</td>
                <td className={styles.actionCell}>
                  <Link to={action.to} className={styles.action}>
                    {action.label}
                    <ArrowRight size={ARROW_ICON_SIZE} aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {entries.map(({ event, status }) => {
          const action = getEventAction(event, status)
          const tileClassName = status === "draft" ? styles.tileDraft : styles.tile

          return (
            <li key={event.id} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={tileClassName}>
                  <Calendar size={TILE_ICON_SIZE} aria-hidden="true" />
                </span>
                <div className={styles.cardText}>
                  <span className={styles.name}>{event.name}</span>
                  <span className={styles.cardDates}>{formatEventDates(event)}</span>
                </div>
                <StatusPill tone={EVENT_STATUS_TONES[status]}>
                  {EVENT_STATUS_LABELS[status]}
                </StatusPill>
              </div>
              <Link to={action.to} className={styles.cardAction}>
                {action.label}
                <ArrowRight size={ARROW_ICON_SIZE} aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
