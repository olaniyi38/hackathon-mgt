import InitialsAvatar from "~/components/Avatar"
import StatusPill from "~/components/StatusPill"
import { ROLE_LABELS, type Member } from "~/features/people/types"

import MemberActions from "../MemberActions"
import styles from "./styles.module.css"

const MEMBER_AVATAR_SIZE = 46

interface MembersTableProps {
  members: Member[]
  currentUserId: string
  onRemove: (member: Member) => void
}

interface StatusCellProps {
  member: Member
}

function StatusCell({ member }: StatusCellProps) {
  if (member.status === "active") {
    return (
      <StatusPill tone="success" size="large">
        Active
      </StatusPill>
    )
  }

  return (
    <StatusPill tone="warning" size="large">
      Invited
    </StatusPill>
  )
}

interface PersonCellProps {
  member: Member
  isCurrentUser: boolean
}

function PersonCell({ member, isCurrentUser }: PersonCellProps) {
  return (
    <div className={styles.person}>
      <InitialsAvatar name={member.name} size={MEMBER_AVATAR_SIZE} />
      <div className={styles.personText}>
        <span className={styles.nameLine}>
          <span className={styles.name}>{member.name}</span>
          {isCurrentUser && <StatusPill tone="neutral">You</StatusPill>}
        </span>
        <span className={styles.email}>{member.email}</span>
      </div>
    </div>
  )
}

export default function MembersTable({ members, currentUserId, onRemove }: MembersTableProps) {
  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Person</th>
            <th>Role</th>
            <th>Status</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id}>
              <td>
                <PersonCell member={member} isCurrentUser={member.id === currentUserId} />
              </td>
              <td className={styles.role}>{ROLE_LABELS[member.role]}</td>
              <td>
                <StatusCell member={member} />
              </td>
              <td className={styles.actions}>
                <MemberActions
                  member={member}
                  members={members}
                  currentUserId={currentUserId}
                  onRemove={onRemove}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {members.map((member) => (
          <li key={member.id} className={styles.card}>
            <PersonCell member={member} isCurrentUser={member.id === currentUserId} />
            <div className={styles.cardMeta}>
              <span>{ROLE_LABELS[member.role]} ·</span>
              <StatusCell member={member} />
            </div>
            <div className={styles.cardActions}>
              <MemberActions
                member={member}
                members={members}
                currentUserId={currentUserId}
                onRemove={onRemove}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
