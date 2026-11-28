import { useState } from "react"
import toast from "react-hot-toast"
import { Link } from "react-router"

import InitialsAvatar from "~/components/Avatar"
import StatusPill from "~/components/StatusPill"
import type { HackathonEvent } from "~/features/events/types"
import { useAssignmentsQuery, useSetSubmissionJudges } from "~/hooks/useJudging"
import { useMembersQuery } from "~/hooks/usePeople"
import { Button } from "~/shadcn/ui/button"
import { Checkbox } from "~/shadcn/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/shadcn/ui/dialog"

import styles from "./styles.module.css"

const AVATAR_SIZE = 36

interface AssignJudgesDialogProps {
  open: boolean
  event: HackathonEvent
  submissionId: string
  projectName: string
  onClose: () => void
}

export default function AssignJudgesDialog(props: AssignJudgesDialogProps) {
  const { open, onClose } = props

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className={styles.content}>
        {open && <AssignJudgesForm {...props} />}
      </DialogContent>
    </Dialog>
  )
}

/** Mounted only while open so the selection resets from the saved assignments each time. */
function AssignJudgesForm({ event, submissionId, projectName, onClose }: AssignJudgesDialogProps) {
  const membersQuery = useMembersQuery()
  const assignmentsQuery = useAssignmentsQuery(event.id)
  const setJudges = useSetSubmissionJudges(event.id)
  const [edited, setEdited] = useState<string[] | null>(null)

  const judges = (membersQuery.data ?? []).filter((member) => event.judgeIds.includes(member.id))
  const saved = (assignmentsQuery.data ?? [])
    .filter((assignment) => assignment.submissionId === submissionId)
    .map((assignment) => assignment.judgeId)
  const selected = edited ?? saved

  const handleToggle = (judgeId: string) => {
    setEdited(
      selected.includes(judgeId) ? selected.filter((id) => id !== judgeId) : [...selected, judgeId],
    )
  }

  const handleSave = () => {
    setJudges.mutate(
      { submissionId, judgeIds: selected },
      {
        onSuccess: () => {
          toast.success("Judges updated")
          onClose()
        },
        onError: (error: Error) => {
          toast.error(error.message)
        },
      },
    )
  }

  return (
    <>
      <div className={styles.header}>
        <DialogTitle className={styles.title}>Assign judges</DialogTitle>
        <DialogDescription className={styles.description}>
          Choose who scores {projectName}.
        </DialogDescription>
      </div>
      <div className={styles.body}>
        {judges.length === 0 ? (
          <p className={styles.empty}>
            No judges on this event yet.{" "}
            <Link to={`/events/${event.id}/settings`} className={styles.link}>
              Add judges in Settings
            </Link>
          </p>
        ) : (
          <ul className={styles.list}>
            {judges.map((judge) => (
              <li key={judge.id}>
                <label className={styles.row}>
                  <Checkbox
                    checked={selected.includes(judge.id)}
                    onCheckedChange={() => handleToggle(judge.id)}
                  />
                  <InitialsAvatar name={judge.name} size={AVATAR_SIZE} />
                  <span className={styles.name}>{judge.name}</span>
                  <StatusPill tone={judge.status === "active" ? "success" : "neutral"}>
                    {judge.status === "active" ? "Active" : "Invited"}
                  </StatusPill>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.footer}>
        <Button type="button" variant="outline" className={styles.action} onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          className={styles.save}
          disabled={judges.length === 0 || setJudges.isPending}
          onClick={handleSave}>
          Save
        </Button>
      </div>
    </>
  )
}
