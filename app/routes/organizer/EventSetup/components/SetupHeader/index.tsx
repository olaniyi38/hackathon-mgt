import { useEffect, useState } from "react"

import { SETUP_STEPS, type SetupStepId, type SetupStepState } from "~/features/events/types"
import { Button } from "~/shadcn/ui/button"

import { getSaveStatusLabel } from "../../saveStatus"
import type { SaveState } from "../../useEventDraft"
import styles from "./styles.module.css"

const STATUS_REFRESH_MS = 30_000

interface SetupHeaderProps {
  stepId: SetupStepId
  states: Record<SetupStepId, SetupStepState>
  saveState: SaveState
  lastSavedAt: Date | null
  isExiting: boolean
  onSaveAndExit: () => void
}

export default function SetupHeader({
  stepId,
  states,
  saveState,
  lastSavedAt,
  isExiting,
  onSaveAndExit,
}: SetupHeaderProps) {
  const [now, setNow] = useState(() => new Date())
  const stepIndex = SETUP_STEPS.findIndex((step) => step.id === stepId)
  const title = SETUP_STEPS[stepIndex].title
  const statusLabel = getSaveStatusLabel(saveState, lastSavedAt, now)
  const isError = saveState === "error"
  const dotClassName = isError ? `${styles.dot} ${styles.dotError}` : styles.dot

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, STATUS_REFRESH_MS)

    return () => {
      clearInterval(timer)
    }
  }, [])

  // The label depends on `now`; refresh it whenever the save state or time of the last save changes.
  useEffect(() => {
    setNow(new Date())
  }, [saveState, lastSavedAt])

  return (
    <header className={styles.header}>
      <div className={styles.titles}>
        <p className={styles.eyebrow}>
          Step {stepIndex + 1} of {SETUP_STEPS.length}
        </p>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.progress} aria-hidden="true">
          {SETUP_STEPS.map((step) => {
            const isFilled = step.id === stepId || states[step.id] === "complete"
            const segmentClassName = isFilled
              ? `${styles.segment} ${styles.segmentFilled}`
              : styles.segment

            return <span key={step.id} className={segmentClassName} />
          })}
        </div>
      </div>
      <div className={styles.actions}>
        <p className={styles.status} role="status">
          <span className={dotClassName} aria-hidden="true" />
          {statusLabel}
        </p>
        <Button
          type="button"
          variant="outline"
          className={styles.exit}
          onClick={onSaveAndExit}
          disabled={isExiting}>
          <span className={styles.exitFull}>Save and exit</span>
          <span className={styles.exitShort}>Exit</span>
        </Button>
      </div>
    </header>
  )
}
