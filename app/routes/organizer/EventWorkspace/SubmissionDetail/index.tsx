import { Check, ChevronLeft, ExternalLink, X } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"

import AssignJudgesDialog from "~/components/AssignJudgesDialog"
import QueryError from "~/components/QueryError"
import ReleaseScoresButton from "~/components/ReleaseScoresButton"
import StatusPill from "~/components/StatusPill"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { getSubmissionResult } from "~/features/judging/scoring"
import {
  getRequirementResults,
  getSubmissionStatus,
  SUBMISSION_STATUS_LABELS,
} from "~/features/submissions/status"
import type { SubmissionLinks } from "~/features/submissions/types"
import { useAssignmentsQuery, useScoresQuery } from "~/hooks/useJudging"
import { useMembersQuery } from "~/hooks/usePeople"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { useTeamsQuery } from "~/hooks/useTeams"
import { Button } from "~/shadcn/ui/button"
import { Skeleton } from "~/shadcn/ui/skeleton"

import NotFound from "~/routes/shared/NotFound"
import { useWorkspaceEvent } from "../context"
import { SUBMISSION_STATUS_TONES } from "../Teams/display"
import styles from "./styles.module.css"

const TIMESTAMP_FORMAT = "MMM d, yyyy 'at' h:mm a"
const LINK_ICON_SIZE = 14
const NO_LINKS = "No links provided"

const LINK_LABELS: { key: keyof SubmissionLinks; label: string }[] = [
  { key: "demo", label: "Live demo" },
  { key: "repository", label: "Repository" },
  { key: "video", label: "Demo video" },
  { key: "extraFile", label: "Extra file" },
]

/**
 * Shortens a URL for display.
 * @param url - Full URL.
 * @return The URL without protocol and trailing slash.
 */
function formatLinkText(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

/**
 * Builds a safe absolute href for a stored link.
 * @param url - Stored link text.
 * @return The URL with a protocol.
 */
function toHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `https://${url}`
}

export default function SubmissionDetail() {
  const { submissionId } = useParams()
  const { event } = useWorkspaceEvent()
  const [assignOpen, setAssignOpen] = useState(false)
  const submissionsQuery = useSubmissionsQuery(event.id)
  const teamsQuery = useTeamsQuery(event.id)
  const assignmentsQuery = useAssignmentsQuery(event.id)
  const scoresQuery = useScoresQuery(event.id)
  const membersQuery = useMembersQuery()

  const handleAssignOpen = () => {
    setAssignOpen(true)
  }

  const handleAssignClose = () => {
    setAssignOpen(false)
  }

  const handleRetry = () => {
    submissionsQuery.refetch()
    teamsQuery.refetch()
  }

  if (submissionsQuery.isPending || teamsQuery.isPending) {
    return <Skeleton className={styles.skeleton} />
  }

  if (submissionsQuery.isError || teamsQuery.isError) {
    return <QueryError message="We couldn't load this submission." onRetry={handleRetry} />
  }

  const submission = submissionsQuery.data.find((candidate) => candidate.id === submissionId)

  if (!submission) {
    return <NotFound />
  }

  const team = teamsQuery.data.find((candidate) => candidate.id === submission.teamId)
  const status = getSubmissionStatus(submission, event)
  const requirements = getRequirementResults(submission, event)
  const track = event.tracks.find((candidate) => candidate.id === submission.trackId)
  const links = LINK_LABELS.filter((item) => submission.links[item.key])
  const assignments = (assignmentsQuery.data ?? []).filter(
    (assignment) => assignment.submissionId === submission.id,
  )
  const scores = scoresQuery.data ?? []
  const result = getSubmissionResult(
    submission,
    assignmentsQuery.data ?? [],
    scores,
    event.criteria,
  )
  const submittedText = submission.submittedAt
    ? formatUtcTimestamp(submission.submittedAt, TIMESTAMP_FORMAT)
    : "Not submitted"

  return (
    <div className={styles.page}>
      <Link to={`/events/${event.id}/submissions`} className={styles.back}>
        <ChevronLeft size={16} aria-hidden="true" />
        Back to submissions
      </Link>
      <div className={styles.layout}>
        <section className={styles.main}>
          <h2 className={styles.project}>{submission.projectName || "Untitled project"}</h2>
          <p className={styles.by}>Submitted by {team?.name ?? "Unknown team"}</p>
          <StatusPill tone={SUBMISSION_STATUS_TONES[status]}>
            {SUBMISSION_STATUS_LABELS[status]}
          </StatusPill>
          <h3 className={styles.heading}>Project description</h3>
          <p className={styles.description}>
            {submission.description || "No description provided."}
          </p>
          <h3 className={styles.heading}>Project links</h3>
          {links.length === 0 ? (
            <p className={styles.description}>{NO_LINKS}</p>
          ) : (
            <ul className={styles.links}>
              {links.map((item) => {
                const url = submission.links[item.key] ?? ""

                return (
                  <li key={item.key}>
                    <a
                      href={toHref(url)}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.linkTile}>
                      <span className={styles.linkLabel}>
                        {item.label}
                        <ExternalLink size={LINK_ICON_SIZE} aria-hidden="true" />
                      </span>
                      <span className={styles.linkUrl}>{formatLinkText(url)}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
          <p className={styles.meta}>
            Track: {track?.name ?? "—"} · Submitted {submittedText}
          </p>
          <h3 className={styles.heading}>Judges</h3>
          {assignments.length === 0 ? (
            <p className={styles.description}>No judges assigned yet.</p>
          ) : (
            <ul className={styles.judges}>
              {assignments.map((assignment) => {
                const judge = membersQuery.data?.find((member) => member.id === assignment.judgeId)
                const scored = scores.some(
                  (score) => score.assignmentId === assignment.id && score.status === "submitted",
                )

                return (
                  <li key={assignment.id} className={styles.judge}>
                    <span>{judge?.name ?? "Judge"}</span>
                    <StatusPill tone={scored ? "success" : "neutral"}>
                      {scored ? "Scored" : "Pending"}
                    </StatusPill>
                  </li>
                )
              })}
            </ul>
          )}
          {result.average !== null && (
            <p className={styles.meta}>Average score: {result.average.toFixed(1)} / 100</p>
          )}
        </section>
        <aside className={styles.side}>
          <section className={styles.requirements}>
            <h3 className={styles.requirementsTitle}>Requirements</h3>
            <ul className={styles.requirementList}>
              {requirements.map((requirement) => (
                <li key={requirement.requirementId} className={styles.requirement}>
                  <span>{requirement.label}</span>
                  <span className={requirement.met ? styles.met : styles.missing}>
                    {requirement.met ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <X size={14} aria-hidden="true" />
                    )}
                    {requirement.met ? "Met" : "Missing"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <Button type="button" className={styles.assign} onClick={handleAssignOpen}>
            Assign judges
          </Button>
          <ReleaseScoresButton event={event} />
        </aside>
      </div>
      <AssignJudgesDialog
        open={assignOpen}
        event={event}
        submissionId={submission.id}
        projectName={submission.projectName}
        onClose={handleAssignClose}
      />
    </div>
  )
}
