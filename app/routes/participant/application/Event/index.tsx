import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link, useParams } from "react-router"
import { formatDeadline } from "~/features/events/deadlines"
import { formatEventDates } from "~/features/events/format"
import { getSubmissionStatus, SUBMISSION_STATUS_LABELS } from "~/features/submissions/status"
import { loadParticipantSubmission } from "~/services/participant/submission"
import { participantKeys } from "~/features/participant/routes"
import {
  loadParticipantApplication,
  withdrawParticipantApplication,
} from "~/services/participant/application"
import { Button } from "~/shadcn/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/shadcn/ui/alert-dialog"
import styles from "./styles.module.css"

function ApprovedDashboard({ eventId }: { eventId: string }) {
  const query = useQuery({
    queryKey: [...participantKeys.all, "submission", eventId],
    queryFn: () => loadParticipantSubmission(eventId),
  })
  if (query.isLoading) return <p>Loading project…</p>
  if (!query.data) return <p>We couldn't load your project.</p>
  const { event, submission, team } = query.data
  const projectStatus = SUBMISSION_STATUS_LABELS[getSubmissionStatus(submission, event)]
  return (
    <div className={styles.dashboard}>
      <section className={styles.card}>
        <h2>Hackathon dates</h2>
        <p>{formatEventDates(event)}</p>
        <p>
          Submission deadline:{" "}
          {event.deadlines.submissions
            ? formatDeadline(event.deadlines.submissions)
            : "To be announced"}
        </p>
      </section>
      <section className={styles.card}>
        <h2>Your project</h2>
        <p>
          {submission?.projectName || "No project started"} · {projectStatus}
        </p>
        {team && <p>{team.name}</p>}
        <Button
          className={styles.primary}
          render={<Link to={`/participant/events/${eventId}/submission`} />}>
          View submission
        </Button>
      </section>
      <section className={styles.card}>
        <h2>Results</h2>
        <p>See your outcome once the organizer publishes it.</p>
        <Button variant="outline" render={<Link to={`/participant/events/${eventId}/results`} />}>
          View results
        </Button>
      </section>
      {event.developerDocs.enabled && (
        <section className={styles.card}>
          <h2>Developer resources</h2>
          <Button
            variant="outline"
            render={<Link to={`/participant/events/${eventId}/documentation`} />}>
            Documentation
          </Button>
          <Button variant="outline" render={<Link to={`/participant/events/${eventId}/api`} />}>
            API access
          </Button>
        </section>
      )}
      {event.allowTeams && (
        <section className={styles.card}>
          <h2>Your team</h2>
          <p>{team?.name ?? "You haven't joined a team yet."}</p>
          <Button variant="outline" render={<Link to={`/participant/events/${eventId}/team`} />}>
            View team
          </Button>
        </section>
      )}
    </div>
  )
}

export default function ParticipantEvent() {
  const { eventId = "" } = useParams()
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: participantKeys.application(eventId),
    queryFn: () => loadParticipantApplication(eventId),
  })
  const withdraw = useMutation({
    mutationFn: () => withdrawParticipantApplication(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: participantKeys.all })
      queryClient.invalidateQueries({ queryKey: ["applications"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
  })
  if (query.isLoading) return <main className={styles.page}>Loading hackathon…</main>
  if (query.isError || !query.data)
    return (
      <main className={styles.page}>
        We couldn't load this hackathon.{" "}
        <Link to="/participant/hackathons">Back to hackathons</Link>
      </main>
    )
  const { event, application, draft } = query.data
  const status = application?.status ?? (draft ? "draft" : null)
  if (!status)
    return (
      <main className={styles.page}>
        You haven't applied to this event.{" "}
        <Link to="/participant/hackathons">Back to hackathons</Link>
      </main>
    )
  const label = status.charAt(0).toUpperCase() + status.slice(1)
  return (
    <main className={styles.page}>
      <Link to="/participant/hackathons">← All hackathons</Link>
      <h1>{event.name}</h1>
      <section className={styles.card}>
        <p className={styles.eyebrow}>Application status</p>
        <h2>{label}</h2>
        {status === "pending" && <p>Your application has been submitted and is awaiting review.</p>}
        {status === "approved" && (
          <p>Your application has been approved. You are part of this hackathon.</p>
        )}
        {status === "rejected" && <p>Your application was not accepted.</p>}
        {status === "withdrawn" && <p>You withdrew your application.</p>}
        {status === "draft" && (
          <>
            <p>Continue your saved application.</p>
            <Button render={<Link to={`/participant/events/${eventId}/apply`} />}>
              Continue application
            </Button>
          </>
        )}
        {status === "pending" && (
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" />}>
              Withdraw application
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Withdraw your application?</AlertDialogTitle>
                <AlertDialogDescription>
                  You won't be able to apply to this hackathon again.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep application</AlertDialogCancel>
                <AlertDialogAction onClick={() => withdraw.mutate()}>
                  Withdraw application
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        {withdraw.isError && <p role="alert">{withdraw.error.message}</p>}
      </section>
      {status === "approved" && <ApprovedDashboard eventId={eventId} />}
    </main>
  )
}
