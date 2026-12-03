import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router"
import StatusPill from "~/components/StatusPill"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { participantKeys } from "~/features/participant/routes"
import { loadParticipantResult } from "~/services/participant/results"
import styles from "../styles.module.css"

const OUTCOME_LABELS = { winner: "Winner", finalist: "Finalist", participant: "Participant" }
const OUTCOME_DETAILS = {
  winner: "Your project placed first in this hackathon.",
  finalist: "Your project was selected as a finalist.",
  participant: "Thank you for taking part in this hackathon.",
}

export default function ParticipantResults() {
  const { eventId = "" } = useParams()
  const query = useQuery({
    queryKey: participantKeys.results(eventId),
    queryFn: () => loadParticipantResult(eventId),
  })
  const result = query.data
  return (
    <main className={styles.page}>
      <Link className={styles.back} to={`/participant/events/${eventId}`}>
        ← Back to hackathon
      </Link>
      <h1>Results</h1>
      {query.isPending && <p role="status">Loading results…</p>}
      {query.isError && (
        <p className={styles.card} role="alert">
          {query.error.message}
        </p>
      )}
      {result && <p className={styles.muted}>{result.eventName}</p>}
      {result && !result.publishedAt && (
        <p className={styles.card}>The organizer hasn't published results yet.</p>
      )}
      {result?.publishedAt && (
        <>
          <section className={styles.card}>
            <div className={styles.row}>
              <h2>{result.projectName || "Your hackathon outcome"}</h2>
              <StatusPill tone={result.outcome === "participant" ? "neutral" : "success"}>
                {OUTCOME_LABELS[result.outcome]}
              </StatusPill>
            </div>
            <p>{OUTCOME_DETAILS[result.outcome]}</p>
            <p className={styles.muted}>
              Published {formatUtcTimestamp(result.publishedAt, "MMM d, yyyy")}
            </p>
          </section>
          {result.feedback.length > 0 && (
            <section className={styles.card}>
              <h2>Judges’ written feedback</h2>
              <ul className={styles.inbox}>
                {result.feedback.map((comment, index) => (
                  <li key={`${index}:${comment}`} className={styles.feedback}>
                    {comment}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  )
}
