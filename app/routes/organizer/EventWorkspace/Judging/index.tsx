import { format } from "date-fns"
import { ClipboardCheck, Gavel, Hourglass, Inbox } from "lucide-react"
import { useMemo, useState } from "react"
import toast from "react-hot-toast"

import AssignJudgesDialog from "~/components/AssignJudgesDialog"
import EmptyState from "~/components/EmptyState"
import { parseIsoDate } from "~/features/events/deadlines"
import { getSubmissionResult } from "~/features/judging/scoring"
import { getSubmissionStatus } from "~/features/submissions/status"
import { useAssignAllJudges, useAssignmentsQuery, useScoresQuery } from "~/hooks/useJudging"
import { useMembersQuery } from "~/hooks/usePeople"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { useTeamsQuery } from "~/hooks/useTeams"
import { Button } from "~/shadcn/ui/button"

import StatCard from "../../Dashboard/components/StatCard"
import WorkspaceCard from "../components/WorkspaceCard"
import { useWorkspaceEvent } from "../context"
import CriteriaList from "./components/CriteriaList"
import JudgingTable, { type JudgingRow } from "./components/JudgingTable"
import styles from "./styles.module.css"

const NO_DEADLINE = "—"
const JUDGING_END_FORMAT = "MMM d"

interface AssignTarget {
  submissionId: string
  projectName: string
}

export default function Judging() {
  const { event } = useWorkspaceEvent()
  const [assignTarget, setAssignTarget] = useState<AssignTarget | null>(null)
  const submissionsQuery = useSubmissionsQuery(event.id)
  const teamsQuery = useTeamsQuery(event.id)
  const assignmentsQuery = useAssignmentsQuery(event.id)
  const scoresQuery = useScoresQuery(event.id)
  const membersQuery = useMembersQuery()
  const assignAll = useAssignAllJudges(event.id)

  const rows = useMemo<JudgingRow[]>(() => {
    const assignments = assignmentsQuery.data ?? []
    const scores = scoresQuery.data ?? []
    const teams = teamsQuery.data ?? []
    const members = membersQuery.data ?? []

    return (submissionsQuery.data ?? [])
      .filter((submission) => {
        const status = getSubmissionStatus(submission, event)
        return status === "submitted" || status === "late"
      })
      .map((submission) => {
        const result = getSubmissionResult(submission, assignments, scores, event.criteria)
        const judges = assignments
          .filter((assignment) => assignment.submissionId === submission.id)
          .map((assignment) => members.find((member) => member.id === assignment.judgeId))
          .filter((member) => member !== undefined)

        return {
          submissionId: submission.id,
          teamName: teams.find((team) => team.id === submission.teamId)?.name ?? "",
          projectName: submission.projectName,
          judgeNames: judges.map((judge) => judge.name),
          scoredCount: result.scoredCount,
          assignedCount: result.assignedCount,
          average: result.average,
        }
      })
  }, [
    assignmentsQuery.data,
    event,
    membersQuery.data,
    scoresQuery.data,
    submissionsQuery.data,
    teamsQuery.data,
  ])

  const totalScored = rows.reduce((sum, row) => sum + row.scoredCount, 0)
  const totalAssigned = rows.reduce((sum, row) => sum + row.assignedCount, 0)
  const judgingEnds = event.deadlines.judging
    ? format(parseIsoDate(event.deadlines.judging), JUDGING_END_FORMAT)
    : NO_DEADLINE

  const handleAssignAll = () => {
    assignAll.mutate(undefined, {
      onSuccess: (count) => {
        toast.success(`Judges assigned to ${count} ${count === 1 ? "submission" : "submissions"}`)
      },
    })
  }

  const handleAssign = (row: JudgingRow) => {
    setAssignTarget({ submissionId: row.submissionId, projectName: row.projectName })
  }

  const handleCloseAssign = () => {
    setAssignTarget(null)
  }

  const assignAllButton = (
    <Button
      type="button"
      variant="outline"
      className={styles.assignAll}
      onClick={handleAssignAll}
      disabled={assignAll.isPending || rows.length === 0}>
      Assign all judges to unassigned submissions
    </Button>
  )

  return (
    <div className={styles.page}>
      <div className={styles.stats}>
        <StatCard label="Submissions to judge" value={rows.length} icon={Inbox} />
        <StatCard label="Judges" value={event.judgeIds.length} icon={Gavel} />
        <StatCard
          label="Scores in"
          value={`${totalScored}/${totalAssigned}`}
          icon={ClipboardCheck}
        />
        <StatCard label="Judging ends" value={judgingEnds} icon={Hourglass} />
      </div>
      <WorkspaceCard
        title="Judging progress"
        action={rows.length > 0 ? assignAllButton : undefined}>
        {rows.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Nothing to judge yet"
            description="Submissions appear here once teams submit."
          />
        ) : (
          <JudgingTable rows={rows} onAssign={handleAssign} />
        )}
      </WorkspaceCard>
      <WorkspaceCard title="Criteria" description="Judges score every submission against these.">
        <CriteriaList criteria={event.criteria} />
      </WorkspaceCard>
      {assignTarget && (
        <AssignJudgesDialog
          open
          event={event}
          submissionId={assignTarget.submissionId}
          projectName={assignTarget.projectName}
          onClose={handleCloseAssign}
        />
      )}
    </div>
  )
}
