import { Link, Navigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import StatusPill, { type StatusPillTone } from "~/components/StatusPill"
import { APPLICATION_STATUS_LABELS } from "~/features/applications/types"
import { parseIsoDate } from "~/features/events/deadlines"
import type {
  ParticipantApplicationStatus,
  ParticipantApplicationSummary,
} from "~/features/participant/types"
import { participantKeys } from "~/features/participant/routes"
import { getParticipantSession, listParticipantApplications } from "~/services/participant/shared"
import styles from "../styles.module.css"

const PHASE_ORDER = { live: 0, upcoming: 1, ended: 2 }
const PHASE_LABELS = { live: "Live", upcoming: "Upcoming", ended: "Ended" }
const STATUS_LABELS = { draft: "Draft", ...APPLICATION_STATUS_LABELS }
const STATUS_TONES: Record<ParticipantApplicationStatus, StatusPillTone> = {
  draft: "neutral",
  pending: "warning",
  approved: "success",
  rejected: "neutral",
  withdrawn: "neutral",
}

/**
 * Describes the next step for the participant's application.
 * @param summary - Current event and participant status.
 * @return Guidance on the switcher card.
 */
function getNextStep({
  event,
  status,
  phase,
  applicationsOpen,
}: ParticipantApplicationSummary): string {
  if (status === "draft") {
    return applicationsOpen ? "Continue your application" : "Applications closed"
  }
  if (status === "pending") {
    return "Awaiting organizer review"
  }
  if (status === "rejected") {
    return "Application was not accepted"
  }
  if (status === "withdrawn") {
    return "Application withdrawn"
  }
  if (phase === "upcoming" && event.startDate) {
    return `Starts ${format(parseIsoDate(event.startDate), "MMM d, yyyy")}`
  }
  if (phase === "live" && event.deadlines.submissions) {
    return `Submissions due ${format(parseIsoDate(event.deadlines.submissions), "MMM d, yyyy")}`
  }
  return phase === "ended" ? "Event ended" : "Open event for details"
}

export default function ParticipantSwitcher() {
  const session = useQuery({ queryKey: participantKeys.session, queryFn: getParticipantSession })
  const applications = useQuery({
    queryKey: participantKeys.switcher,
    queryFn: listParticipantApplications,
    enabled: Boolean(session.data),
  })
  const sorted = [...(applications.data ?? [])].sort((first, second) => {
    const firstInactive = first.status === "rejected" || first.status === "withdrawn"
    const secondInactive = second.status === "rejected" || second.status === "withdrawn"
    return (
      Number(firstInactive) - Number(secondInactive) ||
      PHASE_ORDER[first.phase] - PHASE_ORDER[second.phase]
    )
  })
  if (session.isLoading) {
    return <main className={styles.page}>Loading…</main>
  }
  if (session.isError) {
    return <main className={styles.page}>Could not load your account.</main>
  }
  if (!session.data) {
    return <Navigate to="/participant/sign-in" replace />
  }
  return (
    <main className={styles.page}>
      <div className={styles.row}>
        <div>
          <h1 className={styles.title}>Your hackathons</h1>
          <p className={styles.muted}>Keep track of your applications and activity.</p>
        </div>
        <Link className={styles.button} to="/join">
          Join another hackathon
        </Link>
      </div>
      {applications.isLoading && <p>Loading hackathons…</p>}
      {applications.isError && <p className={styles.error}>Could not load your hackathons.</p>}
      {applications.data && sorted.length === 0 && (
        <p className={styles.muted}>
          You haven&apos;t joined a hackathon yet. Enter an event code to get started.
        </p>
      )}
      <div className={styles.grid}>
        {sorted.map((summary) => {
          const { event, organizer, status, phase } = summary
          const nextStep = getNextStep(summary)
          const inactive = status === "rejected" || status === "withdrawn"
          const destination =
            status === "draft"
              ? `/participant/events/${event.id}/apply`
              : `/participant/events/${event.id}`
          return (
            <article className={`${styles.card} ${inactive ? styles.dim : ""}`} key={event.id}>
              <h2>{event.name}</h2>
              <p className={styles.muted}>Organized by {organizer}</p>
              <div className={`${styles.actions} ${styles.cardActions}`}>
                <StatusPill tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</StatusPill>
                <StatusPill
                  tone={phase === "upcoming" ? "info" : phase === "live" ? "success" : "neutral"}>
                  {PHASE_LABELS[phase]}
                </StatusPill>
              </div>
              <p className={styles.muted}>{nextStep}</p>
              <Link className={`${styles.secondary} ${styles.cardLink}`} to={destination}>
                Open
              </Link>
            </article>
          )
        })}
      </div>
    </main>
  )
}
