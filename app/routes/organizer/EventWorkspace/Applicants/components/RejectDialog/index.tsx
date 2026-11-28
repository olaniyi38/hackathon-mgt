import { useState, type ChangeEvent } from "react"
import toast from "react-hot-toast"

import type { Application } from "~/features/applications/types"
import { useDecideApplications } from "~/hooks/useApplications"
import { Button } from "~/shadcn/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/shadcn/ui/dialog"
import { Textarea } from "~/shadcn/ui/textarea"

import styles from "./styles.module.css"

export const REJECT_REASON_MAX = 500
const COUNTER_THRESHOLD = 400

interface RejectDialogProps {
  open: boolean
  eventId: string
  applications: Application[]
  onDone: () => void
  onCancel: () => void
}

/**
 * Words the dialog title and body for one or several applications.
 * @param applications - Applications being rejected.
 * @return Title, description, button label and success toast.
 */
function getCopy(applications: Application[]) {
  const count = applications.length

  if (count === 1) {
    const name = applications[0].name
    return {
      title: "Reject application?",
      description: `${name} will be marked as rejected. The applicant will be notified.`,
      confirm: "Reject application",
      success: `${name} rejected`,
    }
  }

  return {
    title: `Reject ${count} applications?`,
    description: `${count} applicants will be marked as rejected and notified.`,
    confirm: `Reject ${count} applications`,
    success: `${count} applications rejected`,
  }
}

export default function RejectDialog({
  open,
  eventId,
  applications,
  onDone,
  onCancel,
}: RejectDialogProps) {
  const [reason, setReason] = useState("")
  const decide = useDecideApplications(eventId)
  const copy = getCopy(applications)
  const showCounter = reason.length >= COUNTER_THRESHOLD

  const handleReasonChange = (changeEvent: ChangeEvent<HTMLTextAreaElement>) => {
    setReason(changeEvent.target.value.slice(0, REJECT_REASON_MAX))
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setReason("")
      onCancel()
    }
  }

  const handleConfirm = () => {
    if (applications.length === 0) {
      return
    }

    decide.mutate(
      { ids: applications.map((application) => application.id), decision: "rejected", reason },
      {
        onSuccess: () => {
          toast.success(copy.success)
          setReason("")
          onDone()
        },
        onError: (error: Error) => {
          toast.error(error.message)
        },
      },
    )
  }

  return (
    <Dialog open={open && applications.length > 0} onOpenChange={handleOpenChange}>
      <DialogContent className={styles.content}>
        <div className={styles.header}>
          <DialogTitle className={styles.title}>{copy.title}</DialogTitle>
        </div>
        <div className={styles.body}>
          <DialogDescription className={styles.description}>{copy.description}</DialogDescription>
          <label className={styles.label} htmlFor="reject-reason">
            Reason (optional)
          </label>
          <Textarea
            id="reject-reason"
            value={reason}
            onChange={handleReasonChange}
            maxLength={REJECT_REASON_MAX}
            placeholder="Add a short reason for the decision"
            className={styles.textarea}
          />
          {showCounter && (
            <p className={styles.counter}>
              {reason.length} / {REJECT_REASON_MAX}
            </p>
          )}
        </div>
        <div className={styles.footer}>
          <Button type="button" variant="outline" className={styles.cancel} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            className={styles.confirm}
            disabled={decide.isPending}
            onClick={handleConfirm}>
            {copy.confirm}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
