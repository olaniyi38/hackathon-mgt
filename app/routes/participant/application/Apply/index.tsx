import { useQuery } from "@tanstack/react-query"
import { Link, useParams, useSearchParams } from "react-router"
import { formatDeadline } from "~/features/events/deadlines"
import { formatEventDates } from "~/features/events/format"
import { PROFILE_FIELDS } from "~/features/participant/application/validation"
import { participantKeys } from "~/features/participant/routes"
import { loadParticipantApplication } from "~/services/participant/application"
import ApplicationForm from "./ApplicationForm"
import styles from "./styles.module.css"

export default function ParticipantApply() {
  const { eventId = "" } = useParams()
  const [search] = useSearchParams()
  const code = search.get("code") ?? ""
  const inviteId = search.get("invite") ?? ""
  const query = useQuery({
    queryKey: [...participantKeys.application(eventId), code, inviteId],
    queryFn: () => loadParticipantApplication(eventId, code, inviteId),
  })
  if (query.isLoading) return <main className={styles.page}>Loading application…</main>
  if (query.isError || !query.data)
    return (
      <main className={styles.page}>
        We couldn't load your application.{" "}
        <Link to="/participant/hackathons">Back to hackathons</Link>
      </main>
    )
  const view = query.data
  if (view.application)
    return (
      <main className={styles.page}>
        You already applied to this event.{" "}
        <Link to={`/participant/events/${eventId}`}>View application</Link>
      </main>
    )
  if (!view.allowed)
    return (
      <main className={styles.page}>
        Use a valid event code or an accepted team invitation to apply.{" "}
        <Link to="/join">Enter a code</Link>
      </main>
    )
  if (view.closed) {
    return (
      <main className={styles.page}>
        <div className={styles.form}>
          <Link to="/participant/hackathons">← All hackathons</Link>
          <h1>{view.event.name}</h1>
          <p>Applications are closed. {view.draft ? "Your saved draft is read-only." : ""}</p>
          {view.draft && (
            <section className={styles.card}>
              <h2>Saved application</h2>
              {PROFILE_FIELDS.map(([name, label]) => (
                <p key={name}>
                  <strong>{label}:</strong> {view.draft?.profile[name] || "—"}
                </p>
              ))}
              {view.event.questions.map((question) => (
                <p key={question.id}>
                  <strong>{question.text}:</strong> {view.draft?.answers[question.id] || "—"}
                </p>
              ))}
            </section>
          )}
        </div>
      </main>
    )
  }
  return (
    <main className={`${styles.page} ${styles.applicationLayout}`}>
      <ApplicationForm view={view} code={code} inviteId={inviteId} />
      <aside className={`${styles.card} ${styles.eventSummary}`} aria-label="Event details">
        <h2>{view.event.name}</h2>
        <p>{formatEventDates(view.event)}</p>
        {view.event.deadlines.applications && (
          <p>
            <strong>Apply by</strong>
            <br />
            {formatDeadline(view.event.deadlines.applications)}
          </p>
        )}
      </aside>
    </main>
  )
}
