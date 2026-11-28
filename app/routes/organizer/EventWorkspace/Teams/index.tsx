import { Info, Users, X } from "lucide-react"
import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router"

import EmptyState from "~/components/EmptyState"
import QueryError from "~/components/QueryError"
import { getSubmissionStatus } from "~/features/submissions/status"
import { getTeamStatus, TEAM_STATUS_LABELS } from "~/features/teams/status"
import { useApplicationsQuery } from "~/hooks/useApplications"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { useTeamsQuery } from "~/hooks/useTeams"
import { Skeleton } from "~/shadcn/ui/skeleton"

import { useWorkspaceEvent } from "../context"
import TeamSheet from "./components/TeamSheet"
import TeamsTable, { type TeamRow } from "./components/TeamsTable"
import { parseTeamStatusFilter, TEAM_STATUS_FILTER_ALL } from "./display"
import styles from "./styles.module.css"

const STATUS_PARAM = "status"
const TEAM_PARAM = "team"
const SKELETON_KEYS = ["row-1", "row-2", "row-3"]

export default function Teams() {
  const { event, now } = useWorkspaceEvent()
  const [searchParams, setSearchParams] = useSearchParams()
  const teamsQuery = useTeamsQuery(event.id)
  const applicationsQuery = useApplicationsQuery(event.id)
  const submissionsQuery = useSubmissionsQuery(event.id)

  const statusFilter = parseTeamStatusFilter(searchParams.get(STATUS_PARAM))
  const openTeamId = searchParams.get(TEAM_PARAM)
  const teams = useMemo(() => teamsQuery.data ?? [], [teamsQuery.data])
  const submissions = useMemo(() => submissionsQuery.data ?? [], [submissionsQuery.data])
  const applications = useMemo(() => applicationsQuery.data ?? [], [applicationsQuery.data])

  const rows = useMemo<TeamRow[]>(() => {
    return teams.map((team) => {
      const submission = submissions.find((s) => s.teamId === team.id)
      return {
        team,
        status: getTeamStatus(team, event, submission, now),
        submissionStatus: getSubmissionStatus(submission, event),
      }
    })
  }, [teams, submissions, event, now])

  const visibleRows =
    statusFilter === TEAM_STATUS_FILTER_ALL
      ? rows
      : rows.filter((row) => row.status === statusFilter)
  const openRow = rows.find((row) => row.team.id === openTeamId)
  const openSubmission = openRow ? submissions.find((s) => s.teamId === openRow.team.id) : undefined
  const isPending = teamsQuery.isPending || submissionsQuery.isPending
  const isError = teamsQuery.isError || submissionsQuery.isError

  const updateParam = useCallback(
    (name: string, value: string) => {
      const next = new URLSearchParams(searchParams)
      if (value) {
        next.set(name, value)
      } else {
        next.delete(name)
      }
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const handleOpen = (teamId: string) => {
    updateParam(TEAM_PARAM, teamId)
  }

  const handleCloseSheet = () => {
    updateParam(TEAM_PARAM, "")
  }

  const handleClearFilter = () => {
    updateParam(STATUS_PARAM, "")
  }

  const handleRetry = () => {
    teamsQuery.refetch()
    submissionsQuery.refetch()
  }

  if (!event.allowTeams) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={Users}
          title="Teams are turned off for this event."
          description="Participants apply and submit individually."
        />
      </div>
    )
  }

  const invitations = event.participantInvitations ? "enabled" : "disabled"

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
    body = <QueryError message="We couldn't load the teams." onRetry={handleRetry} />
  } else if (teams.length === 0) {
    body = (
      <EmptyState
        icon={Users}
        title="No teams yet"
        description="Teams appear here as approved participants form them."
      />
    )
  } else if (visibleRows.length === 0) {
    body = (
      <EmptyState
        icon={Users}
        title="No teams match this filter"
        description="Remove the filter to see every team."
      />
    )
  } else {
    body = <TeamsTable rows={visibleRows} maxTeamSize={event.maxTeamSize} onOpen={handleOpen} />
  }

  return (
    <div className={styles.page}>
      <div className={styles.rules}>
        <Info size={18} className={styles.rulesIcon} aria-hidden="true" />
        <div>
          <p className={styles.rulesTitle}>Event team rules</p>
          <p className={styles.rulesText}>
            Minimum team size: {event.minTeamSize} · Maximum team size: {event.maxTeamSize} ·
            Participant invitations {invitations}
          </p>
        </div>
      </div>
      {statusFilter !== TEAM_STATUS_FILTER_ALL && (
        <button type="button" className={styles.chip} onClick={handleClearFilter}>
          Showing {TEAM_STATUS_LABELS[statusFilter].toLowerCase()} teams
          <X size={14} aria-hidden="true" />
          <span className={styles.srOnly}>Remove filter</span>
        </button>
      )}
      <div className={styles.card}>{body}</div>
      <TeamSheet
        team={openRow?.team ?? null}
        event={event}
        status={openRow?.status ?? "complete"}
        submission={openSubmission}
        submissionStatus={openRow?.submissionStatus ?? "not_started"}
        applications={applications}
        now={now}
        onClose={handleCloseSheet}
      />
    </div>
  )
}
