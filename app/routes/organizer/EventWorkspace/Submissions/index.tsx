import { FileText } from "lucide-react"
import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router"

import EmptyState from "~/components/EmptyState"
import QueryError from "~/components/QueryError"
import {
  getRequirementResults,
  getSubmissionStatus,
  SUBMISSION_STATUS_LABELS,
} from "~/features/submissions/status"
import type { SubmissionStatus } from "~/features/submissions/types"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { useTeamsQuery } from "~/hooks/useTeams"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"
import { Skeleton } from "~/shadcn/ui/skeleton"

import { useWorkspaceEvent } from "../context"
import DeadlineBanner from "./components/DeadlineBanner"
import SubmissionsTable, { type SubmissionRow } from "./components/SubmissionsTable"
import {
  FILTER_ALL,
  filterSubmissionRows,
  parseSubmissionStatusFilter,
  type SubmissionStatusFilter,
} from "./filtering"
import styles from "./styles.module.css"

const STATUS_PARAM = "status"
const TRACK_PARAM = "track"
const UNTITLED_PROJECT = "Untitled project"
const SKELETON_KEYS = ["row-1", "row-2", "row-3"]
const STATUS_ORDER: SubmissionStatus[] = ["not_started", "draft", "submitted", "late"]

const STATUS_ITEMS = [
  { value: FILTER_ALL, label: "All statuses" },
  ...STATUS_ORDER.map((status) => ({ value: status, label: SUBMISSION_STATUS_LABELS[status] })),
]

export default function Submissions() {
  const { event, now } = useWorkspaceEvent()
  const [searchParams, setSearchParams] = useSearchParams()
  const teamsQuery = useTeamsQuery(event.id)
  const submissionsQuery = useSubmissionsQuery(event.id)

  const status = parseSubmissionStatusFilter(searchParams.get(STATUS_PARAM))
  const requestedTrack = searchParams.get(TRACK_PARAM) ?? FILTER_ALL
  const trackId = event.tracks.some((track) => track.id === requestedTrack)
    ? requestedTrack
    : FILTER_ALL

  const trackItems = useMemo(
    () => [
      { value: FILTER_ALL, label: "All tracks" },
      ...event.tracks.map((track) => ({ value: track.id, label: track.name })),
    ],
    [event.tracks],
  )

  const rows = useMemo<SubmissionRow[]>(() => {
    const teams = teamsQuery.data ?? []
    const submissions = submissionsQuery.data ?? []

    return teams.map((team) => {
      const submission = submissions.find((s) => s.teamId === team.id)
      const results = getRequirementResults(submission, event)
      const track = event.tracks.find((t) => t.id === submission?.trackId)

      return {
        teamId: team.id,
        teamName: team.name,
        submissionId: submission?.id ?? null,
        projectName: submission?.projectName || UNTITLED_PROJECT,
        trackId: submission?.trackId ?? null,
        trackName: track?.name ?? null,
        submittedAt: submission?.submittedAt ?? null,
        status: getSubmissionStatus(submission, event),
        met: results.filter((result) => result.met).length,
        total: results.length,
      }
    })
  }, [teamsQuery.data, submissionsQuery.data, event])

  const visibleRows = filterSubmissionRows(rows, status, trackId)
  const isPending = teamsQuery.isPending || submissionsQuery.isPending
  const isError = teamsQuery.isError || submissionsQuery.isError

  const updateParam = useCallback(
    (name: string, value: string) => {
      const next = new URLSearchParams(searchParams)
      if (value && value !== FILTER_ALL) {
        next.set(name, value)
      } else {
        next.delete(name)
      }
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const handleStatusChange = (value: SubmissionStatusFilter | null) => {
    updateParam(STATUS_PARAM, value ?? FILTER_ALL)
  }

  const handleTrackChange = (value: string | null) => {
    updateParam(TRACK_PARAM, value ?? FILTER_ALL)
  }

  const handleRetry = () => {
    teamsQuery.refetch()
    submissionsQuery.refetch()
  }

  let body
  if (isPending) {
    body = (
      <div className={styles.skeletons}>
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className={styles.skeletonRow} />
        ))}
      </div>
    )
  } else if (isError) {
    body = <QueryError message="We couldn't load the submissions." onRetry={handleRetry} />
  } else if (rows.length === 0) {
    body = (
      <EmptyState
        icon={FileText}
        title="No submissions yet"
        description="Submissions appear here once teams form."
      />
    )
  } else if (visibleRows.length === 0) {
    body = (
      <EmptyState
        icon={FileText}
        title="No submissions match your filters"
        description="Try a different status or track."
      />
    )
  } else {
    body = <SubmissionsTable rows={visibleRows} eventId={event.id} />
  }

  return (
    <div className={styles.page}>
      <DeadlineBanner deadline={event.deadlines.submissions} now={now} />
      <div className={styles.filters}>
        <Select items={STATUS_ITEMS} value={status} onValueChange={handleStatusChange}>
          <SelectTrigger className={styles.select} aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
      <div className={styles.card}>{body}</div>
    </div>
  )
}
