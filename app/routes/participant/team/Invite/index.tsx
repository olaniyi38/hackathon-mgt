import { INVITE_BLOCK_REASONS } from "~/features/participant/invitationStatus"
import { Link, useNavigate, useParams } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { resolveParticipantInvite, respondParticipantInvite } from "~/services/participant/teams"
import styles from "../../entry/styles.module.css"

export default function ParticipantInvite() {
  const { inviteId = "" } = useParams()
  const navigate = useNavigate()
  const client = useQueryClient()
  const invite = useQuery({
    queryKey: ["participant", "invite", inviteId],
    queryFn: () => resolveParticipantInvite(inviteId),
  })
  const response = useMutation({
    mutationFn: (decision: "accepted" | "declined") => respondParticipantInvite(inviteId, decision),
    onSuccess: (result) => {
      client.invalidateQueries({ queryKey: ["participant"] })
      if (result.destination === "apply")
        navigate(
          `/participant/events/${result.eventId}/apply?invite=${encodeURIComponent(inviteId)}`,
        )
      else if (result.destination === "event") navigate(`/participant/events/${result.eventId}`)
      else navigate("/participant/hackathons")
    },
  })
  if (invite.isLoading) return <main className={styles.page}>Loading invitation…</main>
  if (!invite.data)
    return (
      <main className={styles.page}>
        <p className={styles.error}>
          {invite.error instanceof Error ? invite.error.message : "This invitation is unavailable."}
        </p>
      </main>
    )
  const { invitation, event, team, account, application, matchesRecipient } = invite.data
  const wrongAccount = account && !matchesRecipient
  return (
    <main className={styles.page}>
      <section className={`${styles.card} ${styles.form}`}>
        <h1>You&apos;re invited to {team.name}</h1>
        <p className={styles.muted}>
          Join {team.name} for {event.name}. This invitation was sent to {invitation.email}.
        </p>
        {!account && (
          <Link
            className={`${styles.button} ${styles.full}`}
            to={`/participant/sign-in?invite=${encodeURIComponent(inviteId)}`}>
            Sign in to respond
          </Link>
        )}
        {wrongAccount && (
          <p className={styles.error}>
            Sign in with {invitation.email} to respond to this invitation.
          </p>
        )}
        {account && !wrongAccount && invitation.status === "pending" && (
          <>
            <div className={styles.actions}>
              <button
                className={styles.button}
                type="button"
                disabled={response.isPending}
                onClick={() => response.mutate("accepted")}>
                Accept invitation
              </button>
              <button
                className={styles.secondary}
                type="button"
                disabled={response.isPending}
                onClick={() => response.mutate("declined")}>
                Decline
              </button>
            </div>
            {response.error && (
              <p className={styles.error} role="alert">
                {response.error.message}
              </p>
            )}
          </>
        )}
        {invitation.status === "accepted" && account && !wrongAccount && (
          <Link
            className={`${styles.button} ${styles.full}`}
            to={
              application
                ? `/participant/events/${event.id}`
                : `/participant/events/${event.id}/apply?invite=${encodeURIComponent(inviteId)}`
            }>
            {application ? "View event" : "Continue application"}
          </Link>
        )}
        {invitation.status === "blocked" && (
          <p className={styles.error} role="status">
            {account && matchesRecipient && invitation.blockReason
              ? `This invitation cannot be accepted. ${INVITE_BLOCK_REASONS[invitation.blockReason]}`
              : "This invitation is no longer available."}
          </p>
        )}
        {(invitation.status === "accepted" || invitation.status === "declined") && (
          <p className={styles.muted}>This invitation has been {invitation.status}.</p>
        )}
      </section>
    </main>
  )
}
