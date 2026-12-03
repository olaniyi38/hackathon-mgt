import { Check } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"

import { formatUtcTimestamp } from "~/features/events/deadlines"
import type { HackathonEvent } from "~/features/events/types"
import { getReleaseBlockReason } from "~/features/judging/scoring"
import { getSubmissionStatus } from "~/features/submissions/status"
import { useAssignmentsQuery, useReleaseScores, useScoresQuery } from "~/hooks/useJudging"
import { useSubmissionsQuery } from "~/hooks/useSubmissions"
import { Button } from "~/shadcn/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/shadcn/ui/dialog"

import styles from "./styles.module.css"

const RELEASED_FORMAT = "MMM d, yyyy"
const LOADING_REASON = "Checking judging progress…"

interface ReleaseScoresButtonProps {
  event: HackathonEvent
}

export default function ReleaseScoresButton({ event }: ReleaseScoresButtonProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const submissionsQuery = useSubmissionsQuery(event.id)
  const assignmentsQuery = useAssignmentsQuery(event.id)
  const scoresQuery = useScoresQuery(event.id)
  const release = useReleaseScores(event.id)

  const isLoading =
    submissionsQuery.isPending || assignmentsQuery.isPending || scoresQuery.isPending
  const judgeable = (submissionsQuery.data ?? []).filter((submission) => {
    const status = getSubmissionStatus(submission, event)
    return status === "submitted" || status === "late"
  })
  const reason = isLoading
    ? LOADING_REASON
    : getReleaseBlockReason(event, judgeable, assignmentsQuery.data ?? [], scoresQuery.data ?? [])

  const handleOpen = () => {
    setConfirmOpen(true)
  }

  const handleCancel = () => {
    setConfirmOpen(false)
  }

  const handleConfirm = () => {
    release.mutate(undefined, {
      onSuccess: () => {
        toast.success("Scores released")
        setConfirmOpen(false)
      },
      onError: (error: Error) => {
        toast.error(error.message)
        setConfirmOpen(false)
      },
    })
  }

  if (event.scoresReleasedAt) {
    return (
      <p className={styles.released}>
        <Check size={16} aria-hidden="true" />
        Scores released {formatUtcTimestamp(event.scoresReleasedAt, RELEASED_FORMAT)}
      </p>
    )
  }

  return (
    <div className={styles.wrapper}>
      <Button
        type="button"
        variant="outline"
        className={styles.button}
        disabled={reason !== null}
        onClick={handleOpen}>
        Release scores
      </Button>
      {reason && <p className={styles.reason}>{reason}</p>}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className={styles.dialog}>
          <DialogTitle className={styles.title}>Release scores?</DialogTitle>
          <DialogDescription className={styles.description}>
            This finalizes scoring. Use Publish results on the Results page to share outcomes with
            participants.
          </DialogDescription>
          <div className={styles.actions}>
            <Button
              type="button"
              variant="outline"
              className={styles.action}
              onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              type="button"
              className={styles.confirm}
              disabled={release.isPending}
              onClick={handleConfirm}>
              Release scores
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
