import type { MouseEvent } from "react"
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

const ROLE_ATTRIBUTE = "role"
const ALL_ROLES = Object.keys(ROLE_LABELS) as MemberRole[]

export default function MemberActions({
  member,
  members,
  currentUserId,
  onRemove,
}: MemberActionsProps) {
  const resendInvitation = useResendInvitation()
  const changeRole = useChangeMemberRole()
  const targetRoles = ALL_ROLES.filter((role) => role !== member.role)
  const removeBlockReason = getRemoveBlockReason(member, members, currentUserId)
  const roleBlockReason = getRoleChangeBlockReason(member, members, currentUserId)
  const isInvited = member.status === "invited"

  const handleResend = () => {
    resendInvitation.mutate(member.id)
  }

  const handleChangeRole = (event: MouseEvent<HTMLElement>) => {
    const targetRole = event.currentTarget.dataset[ROLE_ATTRIBUTE]

    if (!targetRole || !ALL_ROLES.includes(targetRole as MemberRole)) {
      return
    }

    changeRole.mutate({ id: member.id, role: targetRole as MemberRole })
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
        {targetRoles.map((role) => (
          <DropdownMenuItem
            key={role}
            data-role={role}
            onClick={handleChangeRole}
            disabled={Boolean(roleBlockReason)}>
            <span className={styles.itemText}>
              Change role to {ROLE_LABELS[role]}
              {roleBlockReason && <span className={styles.reason}>{roleBlockReason}</span>}
            </span>
          </DropdownMenuItem>
        ))}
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
