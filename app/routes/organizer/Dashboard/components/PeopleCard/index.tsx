import InitialsAvatar from "~/components/Avatar"
import OutlineLinkButton from "~/components/OutlineLinkButton"
import { ROLE_LABELS, type Member } from "~/features/people/types"

import { getPersonSubtitle } from "../../personSubtitle"
import styles from "./styles.module.css"

const PERSON_AVATAR_SIZE = 40

interface PeopleCardProps {
  members: Member[]
  canManageWorkspace: boolean
}

export default function PeopleCard({ members, canManageWorkspace }: PeopleCardProps) {
  const now = new Date()

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>People</h2>
      <p className={styles.subtitle}>Recent invites and invitations awaiting acceptance.</p>
      <ul className={styles.list}>
        {members.map((member) => {
          const subtitle = getPersonSubtitle(member, now)

          return (
            <li key={member.id} className={styles.row}>
              <InitialsAvatar name={member.name} size={PERSON_AVATAR_SIZE} />
              <div className={styles.text}>
                <span className={styles.name}>{member.name}</span>
                <span className={styles.meta}>
                  {ROLE_LABELS[member.role]} · {subtitle}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
      {canManageWorkspace && (
        <OutlineLinkButton to="/organizer-access">Manage access</OutlineLinkButton>
      )}
    </section>
  )
}
