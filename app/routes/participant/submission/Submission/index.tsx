import { useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link, useParams } from "react-router"
import StatusPill from "~/components/StatusPill"
import { formatDeadline } from "~/features/events/deadlines"
import { getSubmissionStatus, SUBMISSION_STATUS_LABELS } from "~/features/submissions/status"
import { participantKeys } from "~/features/participant/routes"
import { useFormFields } from "~/hooks/useFormFields"
import {
  loadParticipantSubmission,
  saveParticipantSubmission,
  type ParticipantSubmissionInput,
} from "~/services/participant/submission"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Textarea } from "~/shadcn/ui/textarea"
import styles from "./styles.module.css"

type SubmissionView = Awaited<ReturnType<typeof loadParticipantSubmission>>
const LINK_FIELDS = [
  ["demo", "Demo link"],
  ["repository", "Repository link"],
  ["video", "Video link"],
  ["extraFile", "Extra file link"],
] as const

function SubmissionForm({ view }: { view: SubmissionView }) {
  const queryClient = useQueryClient()
  const current = view.submission
  const { values, handleChange, handleValueChange } = useFormFields({
    projectName: current?.projectName ?? "",
    trackId: current?.trackId ?? "",
    description: current?.description ?? "",
    demo: current?.links.demo ?? "",
    repository: current?.links.repository ?? "",
    video: current?.links.video ?? "",
    extraFile: current?.links.extraFile ?? "",
  })
  const [customFields, setCustomFields] = useState(current?.customFields ?? {})
  const [message, setMessage] = useState("")
  const [revision, setRevision] = useState(current?.updatedAt ?? null)
  const mutation = useMutation({
    mutationFn: (submit: boolean) => {
      const input: ParticipantSubmissionInput = {
        projectName: values.projectName,
        trackId: values.trackId || null,
        description: values.description,
        links: {
          demo: values.demo,
          repository: values.repository,
          video: values.video,
          extraFile: values.extraFile,
        },
        customFields,
      }
      return saveParticipantSubmission(view.event.id, input, submit, revision)
    },
    onSuccess: (submission) => {
      setRevision(submission.updatedAt)
      setMessage(submission.submittedAt ? "Submission saved." : "Draft saved.")
      queryClient.invalidateQueries({ queryKey: participantKeys.all })
      queryClient.invalidateQueries({ queryKey: ["submissions"] })
      queryClient.invalidateQueries({ queryKey: ["teams"] })
      queryClient.invalidateQueries({ queryKey: ["judging"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
    onError: (error) => setMessage(error.message),
  })
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (view.closed || view.teamBelowMinimum) {
      return
    }
    if (!values.projectName.trim()) {
      setMessage("Enter a project name.")
      return
    }
    mutation.mutate(true)
  }
  const handleSave = () => {
    if (!view.closed) {
      mutation.mutate(false)
    }
  }
  const customRequirements = view.event.requirements.filter((item) => item.enabled && item.isCustom)
  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <section className={styles.card}>
        <h2>Project details</h2>
        <label className={styles.field}>
          Project name{" "}
          <Input
            name="projectName"
            value={values.projectName}
            onChange={handleChange}
            disabled={view.closed}
          />
        </label>
        {view.event.tracks.length > 0 && (
          <label className={styles.field}>
            Track{" "}
            <select
              name="trackId"
              value={values.trackId}
              onChange={(event) => handleValueChange("trackId", event.target.value)}
              disabled={view.closed}
              className={styles.select}>
              <option value="">Select a track</option>
              {view.event.tracks.map((track) => (
                <option value={track.id} key={track.id}>
                  {track.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className={styles.field}>
          Project description{" "}
          <Textarea
            name="description"
            value={values.description}
            onChange={handleChange}
            disabled={view.closed}
          />
        </label>
      </section>
      <section className={styles.card}>
        <h2>Project links</h2>
        <p>Add links to your work. Required fields are listed below.</p>
        {LINK_FIELDS.map(([name, label]) => (
          <label className={styles.field} key={name}>
            {label}
            <Input
              name={name}
              type="url"
              value={values[name]}
              onChange={handleChange}
              disabled={view.closed}
              placeholder="https://"
            />
          </label>
        ))}
      </section>
      {customRequirements.length > 0 && (
        <section className={styles.card}>
          <h2>Additional requirements</h2>
          {customRequirements.map((requirement) => (
            <label key={requirement.id} className={styles.field}>
              {requirement.label}
              <Textarea
                value={customFields[requirement.id] ?? ""}
                onChange={(event) =>
                  setCustomFields((previous) => ({
                    ...previous,
                    [requirement.id]: event.target.value,
                  }))
                }
                disabled={view.closed}
              />
            </label>
          ))}
        </section>
      )}
      <section className={styles.card}>
        <h2>Requirements</h2>
        <ul>
          {view.event.requirements
            .filter((item) => item.enabled)
            .map((item) => (
              <li key={item.id}>{item.label}</li>
            ))}
        </ul>
      </section>
      {view.teamBelowMinimum && !current?.submittedAt && (
        <p>
          Your team needs at least {view.event.minTeamSize} joined members before you can submit.
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {!view.closed && (
        <div className={styles.actions}>
          <Button
            type="button"
            variant="outline"
            onClick={handleSave}
            disabled={mutation.isPending}>
            {current?.submittedAt ? "Save changes" : "Save draft"}
          </Button>
          {!current?.submittedAt && (
            <Button
              className={styles.primary}
              type="submit"
              disabled={mutation.isPending || view.teamBelowMinimum}>
              Submit project
            </Button>
          )}
        </div>
      )}
    </form>
  )
}

export default function ParticipantSubmission() {
  const { eventId = "" } = useParams()
  const query = useQuery({
    queryKey: [...participantKeys.all, "submission", eventId],
    queryFn: () => loadParticipantSubmission(eventId),
  })
  if (query.isLoading) return <main className={styles.page}>Loading submission…</main>
  if (query.isError || !query.data)
    return (
      <main className={styles.page}>
        <p>We couldn't load your submission. An approved application is required.</p>
        <Link to={`/participant/events/${eventId}`}>Back to hackathon</Link>
      </main>
    )
  const view = query.data
  const status = getSubmissionStatus(view.submission, view.event)
  const statusTone = status === "submitted" ? "success" : status === "late" ? "warning" : "neutral"
  return (
    <main className={styles.page}>
      <Link to={`/participant/events/${eventId}`}>← Back to {view.event.name}</Link>
      <div className={styles.heading}>
        <h1>Project submission</h1>
        <div>
          <StatusPill tone={statusTone}>{SUBMISSION_STATUS_LABELS[status]}</StatusPill>
        </div>
        <p>{view.team ? `Shared with ${view.team.name}` : "Your project"}</p>
        <p>
          {view.event.deadlines.submissions
            ? `Deadline ${formatDeadline(view.event.deadlines.submissions)}`
            : "No submission deadline set"}
        </p>
        {view.closed && <p>Submissions are closed. Your project is read-only.</p>}
      </div>
      {view.event.allowTeams && !view.team ? (
        <section className={styles.card}>
          <p>Join a team to start your submission.</p>
          <Button render={<Link to={`/participant/events/${eventId}/team`} />}>Go to team</Button>
        </section>
      ) : (
        <SubmissionForm view={view} />
      )}
    </main>
  )
}
