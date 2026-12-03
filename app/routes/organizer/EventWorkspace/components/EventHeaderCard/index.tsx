import { useQuery } from "@tanstack/react-query"
import { CalendarDays, ChevronLeft, ExternalLink } from "lucide-react"
import { Link } from "react-router"

import StatusPill from "~/components/StatusPill"
import { formatEventDates } from "~/features/events/format"
import { EVENT_PHASE_LABELS, getEventPhase } from "~/features/events/phase"
import { getParticipantJoinUrl, participantKeys } from "~/features/participant/routes"
import type { HackathonEvent } from "~/features/events/types"
import { getParticipantJoinCode } from "~/services/participant/shared"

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
  const joinCode = useQuery({
    queryKey: participantKeys.joinCode(event.id),
    queryFn: () => getParticipantJoinCode(event.id),
    enabled: Boolean(event.publishedAt),
  })
  const phase = getEventPhase(event, now)
  const publicUrl = joinCode.data
    ? getParticipantJoinUrl(window.location.origin, joinCode.data)
    : null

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
