import { Ellipsis } from "lucide-react"

import { getRemoveBlockReason, getRoleChangeBlockReason } from "~/features/people/permissions"
import { ROLE_LABELS, type Member, type MemberRole } from "~/features/people/types"
import { useChangeMemberRole, useResendInvitation } from "~/hooks/usePeople"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/shadcn/ui/dropdown-menu"

import styles from "./styles.module.css"

const ACTIONS_ICON_SIZE = 20

interface MemberActionsProps {
  member: Member
  members: Member[]
  currentUserId: string
  onRemove: (member: Member) => void
}

/**
 * Picks the role a member would switch to.
 * @param role - Current role.
 * @return The other role.
 */
function getOtherRole(role: MemberRole): MemberRole {
  return role === "organizer" ? "judge" : "organizer"
}

export default function MemberActions({
  member,
  members,
  currentUserId,
  onRemove,
}: MemberActionsProps) {
  const resendInvitation = useResendInvitation()
  const changeRole = useChangeMemberRole()
  const otherRole = getOtherRole(member.role)
  const removeBlockReason = getRemoveBlockReason(member, members, currentUserId)
  const roleBlockReason = getRoleChangeBlockReason(member, members, currentUserId)
  const isInvited = member.status === "invited"

  const handleResend = () => {
    resendInvitation.mutate(member.id)
  }

  const handleChangeRole = () => {
    changeRole.mutate({ id: member.id, role: otherRole })
  }

  const handleRemove = () => {
    onRemove(member)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className={styles.trigger}
            aria-label={`Actions for ${member.name}`}
          />
        }>
        <Ellipsis size={ACTIONS_ICON_SIZE} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={styles.content}>
        {isInvited && <DropdownMenuItem onClick={handleResend}>Resend invitation</DropdownMenuItem>}
        <DropdownMenuItem onClick={handleChangeRole} disabled={Boolean(roleBlockReason)}>
          <span className={styles.itemText}>
            Change role to {ROLE_LABELS[otherRole]}
            {roleBlockReason && <span className={styles.reason}>{roleBlockReason}</span>}
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={handleRemove}
          disabled={Boolean(removeBlockReason)}>
          <span className={styles.itemText}>
            Remove person
            {removeBlockReason && <span className={styles.reason}>{removeBlockReason}</span>}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
