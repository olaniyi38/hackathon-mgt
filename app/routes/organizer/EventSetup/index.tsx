import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import { Navigate, useNavigate, useParams } from "react-router"

import QueryError from "~/components/QueryError"
import { getSetupStepStates } from "~/features/events/setupValidation"
import { SETUP_STEPS, type HackathonEvent, type SetupStepId } from "~/features/events/types"
import { getSetupPath } from "~/hooks/useEvents"
import { Skeleton } from "~/shadcn/ui/skeleton"

import SetupFooter from "./components/SetupFooter"
import SetupHeader from "./components/SetupHeader"
import SetupStepper from "./components/SetupStepper"
import { STEP_COMPONENTS } from "./steps"
import styles from "./styles.module.css"
import type { StepProps } from "./types"
import { useEventDraft } from "./useEventDraft"

const DEFAULT_STEP_SEGMENT = SETUP_STEPS[0].path
const EVENTS_PATH = "/events"
const DRAFT_SAVED_MESSAGE = "Draft saved"
const LOAD_ERROR_MESSAGE = "We couldn't load this event."

/**
 * Finds a wizard step by its URL segment.
 * @param segment - The `:stepId` route param.
 * @return The step id, or undefined when the segment is unknown.
 */
function findStepId(segment: string | undefined): SetupStepId | undefined {
  return SETUP_STEPS.find((step) => step.path === segment)?.id
}

/**
 * Tells whether an event was already published.
 * @param event - Event to check.
 * @return True when the event has a publish date.
 */
function isPublished(event: HackathonEvent): boolean {
  return event.publishedAt !== null
}

interface SetupWorkspaceProps {
  eventId: string
  stepId: SetupStepId
}

interface StepViewProps extends Omit<StepProps, "showAllErrors"> {
  stepId: SetupStepId
}

function StepView({ stepId, event, onChange, flushPending, onPublishingChange }: StepViewProps) {
  // Captured on entry so errors show straight away when the organizer returns to a step.
  const [showAllErrors] = useState(() => {
    return event.visitedSteps.includes(stepId) && event.lastStep !== stepId
  })
  const StepComponent = STEP_COMPONENTS[stepId]

  return (
    <StepComponent
      event={event}
      onChange={onChange}
      showAllErrors={showAllErrors}
      flushPending={flushPending}
      onPublishingChange={onPublishingChange}
    />
  )
}

function SetupWorkspace({ eventId, stepId }: SetupWorkspaceProps) {
  const navigate = useNavigate()
  const draft = useEventDraft(eventId)
  const { event, update, flushPending } = draft
  const [isExiting, setIsExiting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const visitedSteps = event?.visitedSteps
  const lastStep = event?.lastStep

  const published = event ? isPublished(event) : false

  useEffect(() => {
    if (!visitedSteps || published) {
      return
    }

    const isNewVisit = !visitedSteps.includes(stepId)

    if (isNewVisit || lastStep !== stepId) {
      update({
        visitedSteps: isNewVisit ? [...visitedSteps, stepId] : visitedSteps,
        lastStep: stepId,
      })
    }
  }, [stepId, visitedSteps, lastStep, published, update])

  const goToStep = useCallback(
    (targetId: SetupStepId) => {
      const target = SETUP_STEPS.find((step) => step.id === targetId)

      if (target) {
        navigate(getSetupPath(eventId, target.path))
      }
    },
    [eventId, navigate],
  )

  const stepIndex = SETUP_STEPS.findIndex((step) => step.id === stepId)

  const handleBack = useCallback(() => {
    goToStep(SETUP_STEPS[stepIndex - 1].id)
  }, [goToStep, stepIndex])

  const handleContinue = useCallback(() => {
    goToStep(SETUP_STEPS[stepIndex + 1].id)
  }, [goToStep, stepIndex])

  const handleSaveAndExit = useCallback(() => {
    setIsExiting(true)
    flushPending().then(() => {
      toast.success(DRAFT_SAVED_MESSAGE)
      navigate(EVENTS_PATH)
    })
  }, [flushPending, navigate])

  if (draft.isError) {
    return <QueryError message={LOAD_ERROR_MESSAGE} onRetry={draft.refetch} />
  }

  if (!event) {
    return <Skeleton className={styles.skeleton} />
  }

  if (published) {
    const target = isPublishing
      ? `${EVENTS_PATH}/${eventId}/published`
      : `${EVENTS_PATH}/${eventId}`
    return <Navigate to={target} replace />
  }

  const states = getSetupStepStates(event, stepId)
  const savedAt = draft.lastSavedAt ?? new Date(event.updatedAt)

  return (
    <div className={styles.layout}>
      <aside className={styles.rail}>
        <p className={styles.railTitle}>Event setup</p>
        <SetupStepper currentStep={stepId} states={states} onSelect={goToStep} />
      </aside>
      <div className={styles.main}>
        <SetupHeader
          stepId={stepId}
          states={states}
          saveState={draft.saveState}
          lastSavedAt={savedAt}
          isExiting={isExiting}
          onSaveAndExit={handleSaveAndExit}
        />
        <div className={styles.content}>
          <StepView
            key={stepId}
            event={event}
            stepId={stepId}
            onChange={update}
            flushPending={flushPending}
            onPublishingChange={setIsPublishing}
          />
        </div>
        <SetupFooter stepId={stepId} onBack={handleBack} onContinue={handleContinue} />
      </div>
    </div>
  )
}

export default function EventSetup() {
  const { eventId, stepId: stepSegment } = useParams()
  const stepId = findStepId(stepSegment)

  if (!eventId) {
    return <Navigate to={EVENTS_PATH} replace />
  }

  if (!stepId) {
    return <Navigate to={getSetupPath(eventId, DEFAULT_STEP_SEGMENT)} replace />
  }

  return <SetupWorkspace key={eventId} eventId={eventId} stepId={stepId} />
}
