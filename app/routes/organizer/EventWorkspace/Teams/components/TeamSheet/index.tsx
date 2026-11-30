import { TriangleAlert, X } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"

import InitialsAvatar from "~/components/Avatar"
import StatusPill from "~/components/StatusPill"
import type { Application } from "~/features/applications/types"
import type { HackathonEvent } from "~/features/events/types"
import { SUBMISSION_STATUS_LABELS } from "~/features/submissions/status"
import type { Submission, SubmissionStatus } from "~/features/submissions/types"
import { getJoinedCount, getTeamAttentionReason, TEAM_STATUS_LABELS } from "~/features/teams/status"
import type { Team, TeamStatus } from "~/features/teams/types"
import { Button } from "~/shadcn/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "~/shadcn/ui/sheet"

import { SUBMISSION_STATUS_TONES, TEAM_STATUS_TONES } from "../../display"
import ManageTeamDialog from "../ManageTeamDialog"
import overlayStyles from "../../../components/sheetOverlay.module.css"
import styles from "./styles.module.css"

const AVATAR_SIZE = 36
const ROLE_LABELS = { owner: "Team owner", member: "Member" }
const MEMBER_STATUS_LABELS = { joined: "Joined", invited: "Invitation pending" }

interface TeamSheetProps {
  team: Team | null
  event: HackathonEvent
  status: TeamStatus
  submission: Submission | undefined
  submissionStatus: SubmissionStatus
  applications: Application[]
  now: Date
  onClose: () => void
}

export default function TeamSheet({
  team,
  event,
  status,
  submission,
  submissionStatus,
  applications,
  now,
  onClose,
}: TeamSheetProps) {
  const [manageOpen, setManageOpen] = useState(false)

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose()
    }
  }

  const handleManageOpen = () => {
    setManageOpen(true)
  }

  const handleManageClose = () => {
    setManageOpen(false)
  }

  const reason = team ? getTeamAttentionReason(team, event, submission, now) : null
  const submissionRow = (
    <>
      <span>Project submission</span>
      <StatusPill tone={SUBMISSION_STATUS_TONES[submissionStatus]}>
        {SUBMISSION_STATUS_LABELS[submissionStatus]}
      </StatusPill>
    </>
  )

  return (
    <>
      <Sheet open={Boolean(team)} onOpenChange={handleOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className={styles.content}
          overlayClassName={overlayStyles.overlay}>
          {team && (
            <>
              <header className={styles.header}>
                <div>
                  <StatusPill tone={TEAM_STATUS_TONES[status]}>
                    {TEAM_STATUS_LABELS[status]}
                  </StatusPill>
                  <SheetTitle className={styles.name}>{team.name}</SheetTitle>
                  <SheetDescription className={styles.count}>
                    {getJoinedCount(team)} / {event.maxTeamSize} members
                  </SheetDescription>
                </div>
                <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
                  <X size={20} aria-hidden="true" />
                </button>
              </header>
              <div className={styles.body}>
                {reason && (
                  <div className={styles.callout} role="note">
                    <TriangleAlert size={18} aria-hidden="true" />
                    <div>
                      <p className={styles.calloutTitle}>Team needs attention</p>
                      <p className={styles.calloutText}>{reason}</p>
                    </div>
                  </div>
                )}
                <section>
                  <h3 className={styles.sectionTitle}>Members</h3>
                  <ul className={styles.members}>
                    {team.members.map((member) => {
                      const applicant = applications.find((a) => a.id === member.applicationId)
                      const name = applicant?.name ?? "Unknown participant"

                      return (
                        <li key={member.applicationId} className={styles.member}>
                          <InitialsAvatar name={name} size={AVATAR_SIZE} />
                          <div className={styles.memberText}>
                            <p className={styles.memberName}>{name}</p>
                            <p className={styles.memberRole}>{ROLE_LABELS[member.role]}</p>
                          </div>
                          <StatusPill tone={member.status === "joined" ? "neutral" : "warning"}>
                            {MEMBER_STATUS_LABELS[member.status]}
                          </StatusPill>
                        </li>
                      )
                    })}
                  </ul>
                </section>
                <section>
                  <h3 className={styles.sectionTitle}>Submission</h3>
                  {submission ? (
                    <Link
                      to={`/events/${event.id}/submissions/${submission.id}`}
                      className={styles.submissionRow}>
                      {submissionRow}
                    </Link>
                  ) : (
                    <div className={styles.submissionRow}>{submissionRow}</div>
                  )}
                </section>
                <Button
                  type="button"
                  variant="outline"
                  className={styles.manage}
                  onClick={handleManageOpen}>
                  Manage team
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <ManageTeamDialog
        open={manageOpen}
        team={team}
        event={event}
        applications={applications}
        onClose={handleManageClose}
      />
    </>
  )
}
