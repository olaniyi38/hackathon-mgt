import { Check, X } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { Link } from "react-router"

import InitialsAvatar from "~/components/Avatar"
import StatusPill, { type StatusPillTone } from "~/components/StatusPill"
import {
  APPLICATION_STATUS_LABELS,
  type Application,
  type ApplicationStatus,
  type DecisionAction,
} from "~/features/applications/types"
import { getEligibility } from "~/features/applications/eligibility"
import { useDecideApplications } from "~/hooks/useApplications"
import { Button } from "~/shadcn/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "~/shadcn/ui/sheet"

import { formatApplied, formatDateTime } from "../../display"
import RejectDialog from "../RejectDialog"
import overlayStyles from "../../../components/sheetOverlay.module.css"
import styles from "./styles.module.css"

const AVATAR_SIZE = 52
const CHECK_SIZE = 12
const NO_TEAM_LABEL = "No team"
const REVIEW_WARNING = "Not all requirements were confirmed. Review before approving."

const STATUS_TONES: Record<ApplicationStatus, StatusPillTone> = {
  pending: "warning",
  approved: "success",
  rejected: "neutral",
  withdrawn: "neutral",
}

const ACTION_LABELS: Record<DecisionAction, string> = {
  submitted: "Application submitted",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
}

interface ApplicantSheetProps {
  application: Application | null
  teamName: string | undefined
  eventId: string
  onClose: () => void
}

export default function ApplicantSheet({
  application,
  teamName,
  eventId,
  onClose,
}: ApplicantSheetProps) {
  const [rejectOpen, setRejectOpen] = useState(false)
  const decide = useDecideApplications(eventId)

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose()
    }
  }

  const handleApprove = () => {
    if (!application) {
      return
    }

    decide.mutate(
      { ids: [application.id], decision: "approved", reason: null },
      {
        onSuccess: () => {
          toast.success(`${application.name} approved`)
        },
        onError: (error: Error) => {
          toast.error(error.message)
        },
      },
    )
  }

  const handleOpenReject = () => {
    setRejectOpen(true)
  }

  const handleRejectClose = () => {
    setRejectOpen(false)
  }

  const decided = application && application.status !== "pending" ? application : null
  const decisionEntry = decided
    ? [...decided.history].reverse().find((entry) => entry.action === decided.status)
    : undefined
  const needsReview = application ? getEligibility(application) === "needs_review" : false

  return (
    <>
      <Sheet open={Boolean(application)} onOpenChange={handleOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className={styles.content}
          overlayClassName={overlayStyles.overlay}>
          {application && (
            <>
              <header className={styles.header}>
                <InitialsAvatar name={application.name} size={AVATAR_SIZE} />
                <div className={styles.identity}>
                  <SheetTitle className={styles.name}>{application.name}</SheetTitle>
                  <SheetDescription className={styles.email}>{application.email}</SheetDescription>
                </div>
                <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
                  <X size={20} aria-hidden="true" />
                </button>
              </header>
              <div className={styles.body}>
                <dl className={styles.summary}>
                  <div>
                    <dt>Applied</dt>
                    <dd>{formatApplied(application.appliedAt)}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>
                      <StatusPill tone={STATUS_TONES[application.status]}>
                        {APPLICATION_STATUS_LABELS[application.status]}
                      </StatusPill>
                    </dd>
                  </div>
                  <div>
                    <dt>Team</dt>
                    <dd>
                      {application.teamId ? (
                        <Link
                          to={`/events/${eventId}/teams?team=${application.teamId}`}
                          className={styles.teamLink}>
                          {teamName ?? NO_TEAM_LABEL}
                        </Link>
                      ) : (
                        <span className={styles.teamLink}>{NO_TEAM_LABEL}</span>
                      )}
                    </dd>
                  </div>
                </dl>

                <section>
                  <h3 className={styles.sectionTitle}>Application answers</h3>
                  <ul className={styles.answers}>
                    {application.answers.map((answer) => (
                      <li key={answer.questionId}>
                        <p className={styles.question}>{answer.question}</p>
                        <p className={styles.answer}>{answer.answer}</p>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3 className={styles.sectionTitle}>Eligibility checklist</h3>
                  <ul className={styles.checklist}>
                    {application.eligibility.map((item) => (
                      <li key={item.ruleId} className={styles.checkItem}>
                        <span className={item.confirmed ? styles.checkOk : styles.checkNo}>
                          {item.confirmed ? (
                            <Check size={CHECK_SIZE} aria-hidden="true" />
                          ) : (
                            <X size={CHECK_SIZE} aria-hidden="true" />
                          )}
                        </span>
                        {item.label}
                      </li>
                    ))}
                  </ul>
                  {needsReview && <p className={styles.warning}>{REVIEW_WARNING}</p>}
                </section>

                <section>
                  <h3 className={styles.sectionTitle}>Decision history</h3>
                  <ol className={styles.history}>
                    {application.history.map((entry) => (
                      <li key={entry.id} className={styles.entry}>
                        <p className={styles.entryAction}>{ACTION_LABELS[entry.action]}</p>
                        <p className={styles.entryMeta}>
                          {formatApplied(entry.at)} · {entry.actorName}
                        </p>
                        {entry.reason && <p className={styles.entryReason}>“{entry.reason}”</p>}
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
              <footer className={styles.footer}>
                {decided ? (
                  <>
                    <p className={styles.footerText}>
                      {APPLICATION_STATUS_LABELS[decided.status]} on{" "}
                      {formatDateTime(decisionEntry?.at ?? decided.appliedAt).split(" at ")[0]}
                    </p>
                    {decided.status === "withdrawn" ? null : decided.status === "approved" ? (
                      <Button
                        type="button"
                        variant="outline"
                        className={styles.secondary}
                        onClick={handleOpenReject}>
                        Change decision
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        className={styles.secondary}
                        disabled={decide.isPending}
                        onClick={handleApprove}>
                        Change decision
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    <p className={styles.footerText}>Choose a decision for this application.</p>
                    <div className={styles.footerActions}>
                      <Button
                        type="button"
                        variant="outline"
                        className={styles.secondary}
                        onClick={handleOpenReject}>
                        Reject
                      </Button>
                      <Button
                        type="button"
                        className={styles.approve}
                        disabled={decide.isPending}
                        onClick={handleApprove}>
                        Approve
                      </Button>
                    </div>
                  </>
                )}
              </footer>
            </>
          )}
        </SheetContent>
      </Sheet>
      <RejectDialog
        open={rejectOpen}
        eventId={eventId}
        applications={application ? [application] : []}
        onDone={handleRejectClose}
        onCancel={handleRejectClose}
      />
    </>
  )
}
