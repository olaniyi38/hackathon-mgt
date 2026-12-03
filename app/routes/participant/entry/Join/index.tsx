import { useCallback, useState, type FormEvent } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { format, parseISO } from "date-fns"
import { participantKeys } from "~/features/participant/routes"
import { getParticipantEventPhase } from "~/features/participant/eventTiming"
import { getParticipantSession, resolveJoinCode } from "~/services/participant/shared"
import { useFormFields } from "~/hooks/useFormFields"
import styles from "../styles.module.css"

export default function ParticipantJoin() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const code = (params.get("code") ?? "").trim().toUpperCase()
  const { values, handleChange, handleValueChange } = useFormFields({ code })
  const [formError, setFormError] = useState("")
  const session = useQuery({ queryKey: participantKeys.session, queryFn: getParticipantSession })
  const resolution = useQuery({
    queryKey: [...participantKeys.all, "join", session.data?.id ?? "signed-out", code],
    queryFn: () => resolveJoinCode(code),
    enabled: !session.isLoading && !session.isError,
  })
  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      const enteredCode = values.code.trim().toUpperCase()
      if (!enteredCode || (resolution.data?.kind === "closed" && enteredCode === code)) {
        setFormError("Enter the event code you were given.")
        return
      }
      setFormError("")
      setParams({ code: enteredCode })
      handleValueChange("code", "")
    },
    [values.code, setParams, handleValueChange, code, resolution.data?.kind],
  )
  const handleApply = useCallback(() => {
    if (
      !resolution.data ||
      (resolution.data.kind !== "open" && resolution.data.kind !== "closed")
    ) {
      return
    }
    if (!session.data) {
      navigate(`/participant/sign-in?code=${encodeURIComponent(code)}`)
      return
    }
    const { event, applicationStatus } = resolution.data
    if (resolution.data.kind === "closed" && !applicationStatus) {
      return
    }
    if (applicationStatus && applicationStatus !== "draft") {
      navigate(`/participant/events/${event.id}`)
      return
    }
    navigate(`/participant/events/${event.id}/apply?code=${encodeURIComponent(code)}`)
  }, [resolution.data, session.data, navigate, code])
  const result = resolution.data
  let message = formError
  if (!message && result?.kind === "invalid") {
    message = "That code isn't valid. Check it with the organizer."
  }
  if (!message && result?.kind === "unpublished") {
    message = "This event isn't open yet."
  }
  if (!message && result?.kind === "missing") {
    message = "Enter the event code you were given."
  }
  const eventDetails = result?.kind === "open" || result?.kind === "closed" ? result : null
  const phase = eventDetails ? getParticipantEventPhase(eventDetails.event, new Date()) : null
  const start = eventDetails?.event.startDate
    ? format(parseISO(eventDetails.event.startDate), "MMM d, yyyy")
    : "To be announced"
  const end = eventDetails?.event.endDate
    ? format(parseISO(eventDetails.event.endDate), "MMM d, yyyy")
    : null
  const deadline = eventDetails?.event.deadlines.applications
    ? format(parseISO(eventDetails.event.deadlines.applications), "MMM d, yyyy")
    : null
  return (
    <main className={styles.page}>
      <Link className={styles.back} to="/participant/hackathons">
        ← Back to all hackathons
      </Link>
      {resolution.isLoading && <p>Checking event code…</p>}
      {resolution.isError && (
        <p className={styles.error}>Could not check the event code. Please try again.</p>
      )}
      {!eventDetails && (
        <form className={`${styles.card} ${styles.form}`} onSubmit={handleSubmit}>
          <h1>Join a hackathon</h1>
          <p className={styles.muted}>Enter the event code you were given.</p>
          <label className={styles.field}>
            Event code
            <input
              className={styles.input}
              name="code"
              value={values.code}
              onChange={handleChange}
              autoComplete="off"
            />
          </label>
          {message && (
            <p className={styles.error} role="alert">
              {message}
            </p>
          )}
          <button className={`${styles.button} ${styles.full}`} type="submit">
            Continue
          </button>
        </form>
      )}
      {eventDetails && (
        <div className={styles.details}>
          <section className={styles.card}>
            <h1>{eventDetails.event.name}</h1>
            <p className={styles.muted}>Organized by {eventDetails.organizer}</p>
            <span className={styles.badge}>{phase}</span>
            <div className={styles.dateRow}>
              <p>
                <span className={styles.muted}>Event dates</span>
                <br />
                {start}
                {end ? ` – ${end}` : ""}
              </p>
              <p>
                <span className={styles.muted}>Apply by</span>
                <br />
                {deadline ?? "To be announced"}
              </p>
            </div>
            <p>{eventDetails.event.description}</p>
          </section>
          <section className={styles.card}>
            <h2>Your invitation</h2>
            <p className={styles.muted}>This code connects your application to this event.</p>
            <label className={styles.field}>
              Event code
              <input className={styles.input} value={code} readOnly />
            </label>
            {result?.kind === "closed" ? (
              <>
                <p className={styles.error}>
                  Applications for {eventDetails.event.name} are closed
                  {deadline ? ` (closed ${deadline})` : ""}.
                </p>
                <form onSubmit={handleSubmit}>
                  <label className={styles.field}>
                    Try another event code
                    <input
                      className={styles.input}
                      name="code"
                      value={values.code === code ? "" : values.code}
                      onChange={handleChange}
                      autoComplete="off"
                    />
                  </label>
                  {formError && (
                    <p className={styles.error} role="alert">
                      {formError}
                    </p>
                  )}
                  <button className={`${styles.secondary} ${styles.full}`} type="submit">
                    Check code
                  </button>
                </form>
                {(!session.data || eventDetails.applicationStatus) && (
                  <button
                    className={`${styles.button} ${styles.full}`}
                    type="button"
                    onClick={handleApply}
                    disabled={session.isLoading}>
                    {session.data ? "Open application" : "Sign in to view your application"}
                  </button>
                )}
              </>
            ) : (
              <button
                className={`${styles.button} ${styles.full}`}
                type="button"
                onClick={handleApply}
                disabled={session.isLoading}>
                Apply now
              </button>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
