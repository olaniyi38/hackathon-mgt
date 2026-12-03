import { useQuery } from "@tanstack/react-query"
import { Link, useParams } from "react-router"
import { participantKeys } from "~/features/participant/routes"
import { loadParticipantResources } from "~/services/participant/resources"
import styles from "../styles.module.css"

function ResourcePage({ mode }: { mode: "docs" | "api" }) {
  const { eventId = "" } = useParams()
  const query = useQuery({
    queryKey: participantKeys.resources(eventId),
    queryFn: () => loadParticipantResources(eventId),
  })
  const resources = query.data
  const eventPath = `/participant/events/${eventId}`
  return (
    <main className={styles.page}>
      <Link className={styles.back} to={eventPath}>
        ← Back to hackathon
      </Link>
      <h1>{mode === "docs" ? "Documentation" : "API access"}</h1>
      {query.isPending && <p role="status">Loading developer resources…</p>}
      {query.isError && (
        <p className={styles.card} role="alert">
          {query.error.message}
        </p>
      )}
      {query.isSuccess && !resources && (
        <p className={styles.card}>
          The organizer hasn't enabled developer resources for this hackathon.
        </p>
      )}
      {resources && (
        <section className={styles.card}>
          <h2>{resources.eventName}</h2>
          {mode === "docs" ? (
            <>
              <p>Use the organizer’s technical documentation to get started.</p>
              {resources.documentationUrl ? (
                <a
                  className={styles.back}
                  href={resources.documentationUrl}
                  target="_blank"
                  rel="noreferrer">
                  Open documentation
                </a>
              ) : (
                <p className={styles.muted}>The documentation link is unavailable.</p>
              )}
              <Link className={styles.back} to={`${eventPath}/api`}>
                API access
              </Link>
            </>
          ) : (
            <>
              <p className={styles.muted}>This local demo does not issue live API credentials.</p>
              {resources.instructions ? (
                <p className={styles.feedback}>{resources.instructions}</p>
              ) : (
                <p>The organizer hasn't added API access instructions.</p>
              )}
              <Link className={styles.back} to={`${eventPath}/documentation`}>
                Documentation
              </Link>
            </>
          )}
        </section>
      )}
    </main>
  )
}

export function ParticipantDocumentation() {
  return <ResourcePage mode="docs" />
}

export function ParticipantApiAccess() {
  return <ResourcePage mode="api" />
}
