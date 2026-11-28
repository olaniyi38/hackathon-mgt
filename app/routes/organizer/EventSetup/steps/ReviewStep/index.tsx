import { AlertTriangle, Check } from "lucide-react"
import { useCallback } from "react"
import { Link, useNavigate } from "react-router"

import {
  canPublish,
  getPublishChecklist,
  type PublishChecklistItem,
} from "~/features/events/setupValidation"
import { SETUP_STEPS } from "~/features/events/types"
import { getSetupPath, usePublishEvent } from "~/hooks/useEvents"
import { useMembersQuery } from "~/hooks/usePeople"
import { Button } from "~/shadcn/ui/button"

import SetupCard from "../../components/SetupCard"
import type { StepProps } from "../../types"
import styles from "./styles.module.css"
import { getSetupSummary } from "./summary"

const ICON_SIZE = 14
const JUDGES_ITEM_ID = "judges"
const FIX_LABEL = "Fix"
const ASSIGN_JUDGE_LABEL = "Assign judge"
const BLOCKED_CAPTION = "Complete all required items to publish."
const READY_CAPTION = "Your event page will go live immediately."
const PUBLISH_LABEL = "Publish event"
const PUBLISHING_LABEL = "Publishing…"
const PUBLISHED_SEGMENT = "published"

/**
 * Finds the URL segment for a wizard step.
 * @param stepId - Step to look up.
 * @return The step's route segment.
 */
function getStepSegment(stepId: string): string {
  return SETUP_STEPS.find((step) => step.id === stepId)?.path ?? SETUP_STEPS[0].path
}

interface ChecklistRowProps {
  item: PublishChecklistItem
  eventId: string
}

function ChecklistRow({ item, eventId }: ChecklistRowProps) {
  const linkLabel = item.id === JUDGES_ITEM_ID ? ASSIGN_JUDGE_LABEL : FIX_LABEL
  const fixPath = getSetupPath(eventId, getStepSegment(item.fixStep))

  if (item.done) {
    return (
      <li className={styles.done}>
        <span className={styles.checkCircle} aria-hidden="true">
          <Check size={ICON_SIZE} />
        </span>
        <span className={styles.itemLabel}>{item.label}</span>
      </li>
    )
  }

  return (
    <li className={styles.todo}>
      <AlertTriangle size={ICON_SIZE + 2} className={styles.warnIcon} aria-hidden="true" />
      <span className={styles.itemLabel}>{item.label}</span>
      <Link to={fixPath} className={styles.link}>
        {linkLabel}
      </Link>
    </li>
  )
}

export default function ReviewStep({ event, flushPending, onPublishingChange }: StepProps) {
  const navigate = useNavigate()
  const membersQuery = useMembersQuery()
  const publishMutation = usePublishEvent()
  const checklist = getPublishChecklist(event)
  const summaryRows = getSetupSummary(event, membersQuery.data ?? [])
  const ready = canPublish(event)
  const isPublishing = publishMutation.isPending
  const isDisabled = !ready || isPublishing
  const caption = ready ? READY_CAPTION : BLOCKED_CAPTION
  const buttonLabel = isPublishing ? PUBLISHING_LABEL : PUBLISH_LABEL

  const handlePublish = useCallback(() => {
    if (!canPublish(event)) {
      return
    }

    onPublishingChange(true)

    flushPending()
      .then(() => publishMutation.mutateAsync(event.id))
      .then(() => {
        navigate(`/events/${event.id}/${PUBLISHED_SEGMENT}`)
      })
      .catch(() => {
        // The mutation's onError already shows a toast.
        onPublishingChange(false)
      })
  }, [event, flushPending, navigate, onPublishingChange, publishMutation])

  return (
    <div className={styles.stack}>
      <SetupCard
        title="Ready to publish?"
        description="Complete the required items below before making the event page available.">
        <ul className={styles.checklist}>
          {checklist.map((item) => (
            <ChecklistRow key={item.id} item={item} eventId={event.id} />
          ))}
        </ul>
      </SetupCard>
      <SetupCard title="Setup summary">
        <ul className={styles.summary}>
          {summaryRows.map((row) => (
            <li key={row.stepId} className={styles.summaryRow}>
              <div className={styles.summaryText}>
                <p className={styles.summaryTitle}>{row.title}</p>
                <p className={styles.summaryValue}>{row.summary}</p>
              </div>
              <Link to={getSetupPath(event.id, getStepSegment(row.stepId))} className={styles.link}>
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </SetupCard>
      <section className={styles.publish}>
        <Button
          type="button"
          className={styles.publishButton}
          disabled={isDisabled}
          onClick={handlePublish}>
          {buttonLabel}
        </Button>
        <p className={styles.caption}>{caption}</p>
      </section>
    </div>
  )
}
