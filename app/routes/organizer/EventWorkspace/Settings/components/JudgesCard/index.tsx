import { useState } from "react"
import toast from "react-hot-toast"

import ConfirmDialog from "~/components/ConfirmDialog"
import InviteDialog from "~/components/InviteDialog"
import type { HackathonEvent } from "~/features/events/types"
import { useUpdatePublishedEvent } from "~/hooks/useEvents"
import { useAssignmentsQuery } from "~/hooks/useJudging"
import { useMembersQuery } from "~/hooks/usePeople"
import { Button } from "~/shadcn/ui/button"

import JudgePicker from "../../../../EventSetup/components/JudgePicker"
import WorkspaceCard from "../../../components/WorkspaceCard"
import styles from "./styles.module.css"

const JUDGE_ROLE = "judge"
const SAVED_MESSAGE = "Judges updated"

interface JudgesCardProps {
  event: HackathonEvent
}

/**
 * Tells whether two id lists hold the same ids.
 * @param first - First id list.
 * @param second - Second id list.
 * @return True when both contain exactly the same ids, in any order.
 */
function hasSameIds(first: string[], second: string[]): boolean {
  return first.length === second.length && first.every((id) => second.includes(id))
}

export default function JudgesCard({ event }: JudgesCardProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(event.judgeIds)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const membersQuery = useMembersQuery()
  const assignmentsQuery = useAssignmentsQuery(event.id)
  const updateEvent = useUpdatePublishedEvent()

  const judges = (membersQuery.data ?? []).filter((member) => member.role === JUDGE_ROLE)
  const dirty = !hasSameIds(selectedIds, event.judgeIds)
  const removedIds = event.judgeIds.filter((id) => !selectedIds.includes(id))
  const removedWithAssignments = removedIds.filter((id) =>
    (assignmentsQuery.data ?? []).some((assignment) => assignment.judgeId === id),
  )

  const save = () => {
    updateEvent
      .mutateAsync({ id: event.id, patch: { judgeIds: selectedIds } })
      .then(() => {
        toast.success(SAVED_MESSAGE)
        setConfirmOpen(false)
      })
      .catch((error: Error) => {
        toast.error(error.message)
      })
  }

  const handleSave = () => {
    if (removedWithAssignments.length > 0) {
      setConfirmOpen(true)
      return
    }

    save()
  }

  const handleDiscard = () => {
    setSelectedIds(event.judgeIds)
  }

  const handleInviteClick = () => {
    setInviteOpen(true)
  }

  const handleInvited = (member: { id: string }) => {
    setSelectedIds((current) => [...current, member.id])
  }

  const removedNames = judges
    .filter((judge) => removedWithAssignments.includes(judge.id))
    .map((judge) => judge.name)
    .join(", ")

  return (
    <WorkspaceCard title="Judges" description="Judges can score the submissions assigned to them.">
      <div className={styles.picker}>
        <JudgePicker
          judges={judges}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onInviteClick={handleInviteClick}
        />
      </div>
      <div className={styles.footer}>
        <Button
          type="button"
          variant="outline"
          onClick={handleDiscard}
          disabled={!dirty || updateEvent.isPending}>
          Discard changes
        </Button>
        <Button type="button" onClick={handleSave} disabled={!dirty || updateEvent.isPending}>
          Save judges
        </Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Remove judges?"
        description={`${removedNames} will be unassigned from their submissions and any scores they submitted will be deleted.`}
        confirmLabel="Remove judges"
        tone="danger"
        pending={updateEvent.isPending}
        onConfirm={save}
      />
      <InviteDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        lockedRole={JUDGE_ROLE}
        onInvited={handleInvited}
      />
    </WorkspaceCard>
  )
}
