import { useState } from "react"
import { Plus, Users } from "lucide-react"
import toast from "react-hot-toast"

import ConfirmDialog from "~/components/ConfirmDialog"
import EmptyState from "~/components/EmptyState"
import InviteDialog from "~/components/InviteDialog"
import PageHeader from "~/components/PageHeader"
import QueryError from "~/components/QueryError"
import { useSession } from "~/context/SessionContext"
import type { Member } from "~/features/people/types"
import { useMembersQuery, useRemoveMember } from "~/hooks/usePeople"
import { readStore } from "~/services/mockStore/store"
import { Button } from "~/shadcn/ui/button"
import { Skeleton } from "~/shadcn/ui/skeleton"

import MembersTable from "./components/MembersTable"
import styles from "./styles.module.css"

const SKELETON_COUNT = 4
const SKELETON_KEYS = Array.from({ length: SKELETON_COUNT }, (_, index) => `member-${index}`)

export default function OrganizerAccess() {
  const session = useSession()
  const membersQuery = useMembersQuery()
  const removeMember = useRemoveMember()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<Member | null>(null)
  const members = membersQuery.data ?? []
  const currentUserId = session.currentUser?.id ?? readStore().currentUserId

  const handleOpenInvite = () => {
    setInviteOpen(true)
  }

  const handleRetry = () => {
    membersQuery.refetch()
  }

  const handleRequestRemove = (member: Member) => {
    setMemberToRemove(member)
  }

  const handleRemoveDialogChange = (open: boolean) => {
    if (!open) {
      setMemberToRemove(null)
    }
  }

  const handleConfirmRemove = () => {
    if (!memberToRemove) {
      return
    }

    const removedName = memberToRemove.name

    removeMember
      .mutateAsync(memberToRemove.id)
      .then(() => {
        toast.success(`${removedName} was removed`)
        setMemberToRemove(null)
      })
      .catch(() => {
        setMemberToRemove(null)
      })
  }

  const inviteButton = (
    <Button type="button" className={styles.invite} onClick={handleOpenInvite}>
      <Plus size={18} aria-hidden="true" />
      Invite person
    </Button>
  )

  let body
  if (membersQuery.isPending) {
    body = (
      <div className={styles.skeletons}>
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className={styles.skeletonRow} />
        ))}
      </div>
    )
  } else if (membersQuery.isError) {
    body = <QueryError message="We couldn't load your team." onRetry={handleRetry} />
  } else if (members.length === 0) {
    body = (
      <EmptyState
        icon={Users}
        title="No people yet"
        description="Invite organizers and judges to this workspace."
        action={inviteButton}
      />
    )
  } else {
    body = (
      <MembersTable
        members={members}
        currentUserId={currentUserId}
        onRemove={handleRequestRemove}
      />
    )
  }

  const removeDescription = memberToRemove
    ? `${memberToRemove.name} will lose access to the workspace and any assigned events. You can invite them again later.`
    : ""

  return (
    <div className={styles.page}>
      <PageHeader
        title="Organizer access"
        subtitle="Invite people and manage access to this workspace."
        action={inviteButton}
      />
      <div className={styles.card}>{body}</div>
      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <ConfirmDialog
        open={Boolean(memberToRemove)}
        onOpenChange={handleRemoveDialogChange}
        title="Remove this person?"
        description={removeDescription}
        confirmLabel="Remove person"
        tone="danger"
        pending={removeMember.isPending}
        onConfirm={handleConfirmRemove}
      />
    </div>
  )
}
