import { useCallback, useState, type FormEvent } from "react"
import { INVITE_BLOCK_REASONS } from "~/features/participant/invitationStatus"
import { Link, useParams } from "react-router"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createParticipantTeam,
  createParticipantTeamInvite,
  getParticipantTeam,
  revokeParticipantTeamInvite,
} from "~/services/participant/teams"
import { queryKeys } from "~/services/queryKeys"
import { useFormFields } from "~/hooks/useFormFields"
import styles from "../../entry/styles.module.css"

export default function ParticipantTeam() {
  const { eventId = "" } = useParams()
  const client = useQueryClient()
  const { values, handleChange } = useFormFields({ name: "", email: "" })
  const [inviteLink, setInviteLink] = useState("")
  const [notice, setNotice] = useState("")
  const teamQuery = useQuery({
    queryKey: ["participant", "team", eventId],
    queryFn: () => getParticipantTeam(eventId),
  })
  const createTeam = useMutation({
    mutationFn: () => createParticipantTeam(eventId, values.name),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["participant"] })
      client.invalidateQueries({ queryKey: queryKeys.teams.list(eventId) })
      client.invalidateQueries({ queryKey: queryKeys.applications.list(eventId) })
      client.invalidateQueries({ queryKey: queryKeys.dashboard.all })
    },
  })
  const createInvite = useMutation({
    mutationFn: () => createParticipantTeamInvite(eventId, values.email),
    onSuccess: (id) => {
      setInviteLink(`${window.location.origin}/participant/invite/${encodeURIComponent(id)}`)
      setNotice("")
      client.invalidateQueries({ queryKey: ["participant", "team", eventId] })
    },
  })
  const revoke = useMutation({
    mutationFn: revokeParticipantTeamInvite,
    onSuccess: () => client.invalidateQueries({ queryKey: ["participant", "team", eventId] }),
  })
  const handleTeam = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      if (values.name.trim()) createTeam.mutate()
    },
    [values.name, createTeam],
  )
  const handleInvite = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      if (values.email.trim()) createInvite.mutate()
    },
    [values.email, createInvite],
  )
  const handleCopy = useCallback(() => {
    navigator.clipboard
      .writeText(inviteLink)
      .then(() => setNotice("Invitation link copied."))
      .catch(() => setNotice("Select and copy the invitation link below."))
  }, [inviteLink])
  if (teamQuery.isLoading) return <main className={styles.page}>Loading team…</main>
  if (!teamQuery.data)
    return (
      <main className={styles.page}>
        <p className={styles.error}>
          {teamQuery.error instanceof Error ? teamQuery.error.message : "Could not load your team."}
        </p>
        <Link className={styles.back} to={`/participant/events/${eventId}`}>
          Back to hackathon
        </Link>
      </main>
    )
  const { event, application, team, members, invitations } = teamQuery.data
  const owner = team?.members.some(
    (member) =>
      member.applicationId === application.id &&
      member.role === "owner" &&
      member.status === "joined",
  )
  return (
    <main className={styles.page}>
      <Link className={styles.back} to={`/participant/events/${eventId}`}>
        ← Back to {event.name}
      </Link>
      <h1 className={styles.title}>Team</h1>
      <p className={styles.muted}>
        {event.allowTeams
          ? `Teams can have ${event.minTeamSize}–${event.maxTeamSize} members.`
          : "This event accepts individual submissions."}
      </p>
      {event.allowTeams && !team && application.status === "approved" && (
        <form className={styles.card} onSubmit={handleTeam}>
          <h2>Create a team</h2>
          <label className={styles.field}>
            Team name
            <input
              className={styles.input}
              name="name"
              value={values.name}
              onChange={handleChange}
            />
          </label>
          {createTeam.error && <p className={styles.error}>{createTeam.error.message}</p>}
          <button className={`${styles.button} ${styles.full}`} disabled={createTeam.isPending}>
            Create team
          </button>
        </form>
      )}
      {event.allowTeams && !team && application.status !== "approved" && (
        <p className={styles.muted}>
          Your application must be approved before you can create or join a team.
        </p>
      )}
      {team && (
        <div className={styles.grid}>
          <section className={styles.card}>
            <h2>{team.name}</h2>
            <p className={styles.muted}>
              {team.members.filter((member) => member.status === "joined").length} /{" "}
              {event.maxTeamSize} members
            </p>
            {members.map((member) => (
              <p key={member.applicationId}>
                {member.name} · {member.role}
              </p>
            ))}
            {invitations.map((invite) => (
              <div className={styles.row} key={invite.id}>
                <p className={styles.muted}>
                  {invite.email} ·{" "}
                  {invite.blockReason ? INVITE_BLOCK_REASONS[invite.blockReason] : "Invited"}
                </p>
                {owner && invite.status === "pending" && (
                  <button
                    type="button"
                    className={styles.secondary}
                    disabled={revoke.isPending}
                    onClick={() => revoke.mutate(invite.id)}>
                    Revoke
                  </button>
                )}
              </div>
            ))}
            {revoke.error && <p className={styles.error}>{revoke.error.message}</p>}
          </section>
          {owner && event.participantInvitations && (
            <form className={styles.card} onSubmit={handleInvite}>
              <h2>Invite a teammate</h2>
              <p className={styles.muted}>Share the invitation link with your teammate.</p>
              <label className={styles.field}>
                Email address
                <input
                  className={styles.input}
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                />
              </label>
              {createInvite.error && <p className={styles.error}>{createInvite.error.message}</p>}
              <button
                className={`${styles.button} ${styles.full}`}
                disabled={createInvite.isPending}>
                Create invitation
              </button>
              {inviteLink && (
                <>
                  <label className={styles.field}>
                    Invitation link
                    <input className={styles.input} value={inviteLink} readOnly />
                  </label>
                  <button
                    className={`${styles.secondary} ${styles.full}`}
                    type="button"
                    onClick={handleCopy}>
                    Copy link
                  </button>
                  <p role="status">{notice}</p>
                </>
              )}
            </form>
          )}
        </div>
      )}
    </main>
  )
}
