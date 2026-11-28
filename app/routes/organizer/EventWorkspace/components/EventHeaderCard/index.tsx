import { CalendarDays, ChevronLeft, ExternalLink } from "lucide-react"
import { Link } from "react-router"

import StatusPill from "~/components/StatusPill"
import { formatEventDates } from "~/features/events/format"
import { EVENT_PHASE_LABELS, getEventPhase } from "~/features/events/phase"
import { getPublicEventUrl, PUBLIC_URL_PROTOCOL } from "~/features/events/publicUrl"
import type { HackathonEvent } from "~/features/events/types"
import { useCompanyQuery } from "~/hooks/useCompany"

import { PHASE_TONES } from "../../phaseTone"
import WorkspaceTabs from "../WorkspaceTabs"
import styles from "./styles.module.css"

const ICON_SIZE = 16
const ALL_EVENTS_PATH = "/events"

interface EventHeaderCardProps {
  event: HackathonEvent
  now: Date
}

export default function EventHeaderCard({ event, now }: EventHeaderCardProps) {
  const companyQuery = useCompanyQuery()
  const company = companyQuery.data
  const phase = getEventPhase(event, now)
  const publicUrl = company ? `${PUBLIC_URL_PROTOCOL}${getPublicEventUrl(company, event)}` : null

  return (
    <header className={styles.card}>
      <div className={styles.top}>
        <Link to={ALL_EVENTS_PATH} className={styles.back}>
          <ChevronLeft size={ICON_SIZE} aria-hidden="true" />
          All events
        </Link>
        <div className={styles.titleRow}>
          <div className={styles.text}>
            <div className={styles.nameLine}>
              <h1 className={styles.name}>{event.name}</h1>
              <StatusPill tone={PHASE_TONES[phase]} size="large">
                {EVENT_PHASE_LABELS[phase]}
              </StatusPill>
            </div>
            <p className={styles.dates}>
              <CalendarDays size={ICON_SIZE} aria-hidden="true" />
              {formatEventDates(event)}
            </p>
          </div>
          {publicUrl && (
            <a href={publicUrl} target="_blank" rel="noreferrer" className={styles.viewLink}>
              <ExternalLink size={ICON_SIZE} aria-hidden="true" />
              View event page
            </a>
          )}
        </div>
      </div>
      <WorkspaceTabs eventId={event.id} />
    </header>
  )
}
