import { Info, CircleCheck, Trophy } from "lucide-react"
import { useMemo, useState } from "react"

import EmptyState from "~/components/EmptyState"
import ReleaseScoresButton from "~/components/ReleaseScoresButton"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { getSubmissionResult, rankResults } from "~/features/judging/scoring"
import { getSubmissionStatus } from "~/features/submissions/status"
import { useAssignmentsQuery, useScoresQuery } from "~/hooks/useJudging"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { useTeamsQuery } from "~/hooks/useTeams"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"

import WorkspaceCard from "../components/WorkspaceCard"
import { useWorkspaceEvent } from "../context"
import LeaderboardTable, { type LeaderboardRow } from "./components/LeaderboardTable"
import ParticipantPublicationCard from "./components/ParticipantPublicationCard"
import styles from "./styles.module.css"

const ALL_TRACKS = "all"
const RELEASED_FORMAT = "MMM d, yyyy"
const UNRELEASED_MESSAGE = "Release scores after judging, then publish outcomes to participants."

export default function Results() {
  const { event } = useWorkspaceEvent()
  const [trackId, setTrackId] = useState(ALL_TRACKS)
  const submissionsQuery = useSubmissionsQuery(event.id)
  const teamsQuery = useTeamsQuery(event.id)
  const assignmentsQuery = useAssignmentsQuery(event.id)
  const scoresQuery = useScoresQuery(event.id)

  const trackItems = useMemo(
    () => [
      { value: ALL_TRACKS, label: "All tracks" },
      ...event.tracks.map((track) => ({ value: track.id, label: track.name })),
    ],
    [event.tracks],
  )

  const rows = useMemo<LeaderboardRow[]>(() => {
    const assignments = assignmentsQuery.data ?? []
    const scores = scoresQuery.data ?? []
    const teams = teamsQuery.data ?? []

    const scored = (submissionsQuery.data ?? [])
      .filter((submission) => {
        const status = getSubmissionStatus(submission, event)
        return status === "submitted" || status === "late"
      })
      .filter((submission) => trackId === ALL_TRACKS || submission.trackId === trackId)
      .map((submission) => {
        const result = getSubmissionResult(submission, assignments, scores, event.criteria)

        return {
          submissionId: submission.id,
          teamName: teams.find((team) => team.id === submission.teamId)?.name ?? "",
          projectName: submission.projectName,
          trackName: event.tracks.find((track) => track.id === submission.trackId)?.name ?? "—",
          average: result.average,
          scoredCount: result.scoredCount,
          assignedCount: result.assignedCount,
        }
      })
      .filter((row) => row.average !== null)

    return rankResults(scored)
  }, [
    assignmentsQuery.data,
    event,
    scoresQuery.data,
    submissionsQuery.data,
    teamsQuery.data,
    trackId,
  ])

  const handleTrackChange = (value: string | null) => {
    setTrackId(value ?? ALL_TRACKS)
  }

  const releasedAt = event.scoresReleasedAt
  const banner = releasedAt
    ? `Scores released ${formatUtcTimestamp(releasedAt, RELEASED_FORMAT)}. Participant publication is managed separately.`
    : UNRELEASED_MESSAGE
  const BannerIcon = releasedAt ? CircleCheck : Info
  const bannerClass = releasedAt ? styles.bannerSuccess : styles.bannerInfo

  return (
    <div className={styles.page}>
      <div className={bannerClass} role="status">
        <BannerIcon size={18} aria-hidden="true" />
        <span>{banner}</span>
      </div>
      <ParticipantPublicationCard key={event.id} event={event} />
      <WorkspaceCard title="Leaderboard" action={<ReleaseScoresButton event={event} />}>
        <div className={styles.filters}>
          <Select items={trackItems} value={trackId} onValueChange={handleTrackChange}>
            <SelectTrigger className={styles.select} aria-label="Filter by track">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {trackItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No scored submissions yet"
            description="The leaderboard fills in as judges submit scores."
          />
        ) : (
          <LeaderboardTable rows={rows} />
        )}
      </WorkspaceCard>
    </div>
  )
}
