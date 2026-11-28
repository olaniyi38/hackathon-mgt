import { Check } from "lucide-react"

import { SETUP_STEPS, type SetupStepId, type SetupStepState } from "~/features/events/types"

import styles from "./styles.module.css"

const STATE_LABELS: Record<SetupStepState, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  complete: "Complete",
  has_errors: "Has errors",
}

const CHECK_ICON_SIZE = 16
const ERROR_MARK = "!"

interface SetupStepperProps {
  currentStep: SetupStepId
  states: Record<SetupStepId, SetupStepState>
  onSelect: (stepId: SetupStepId) => void
}

interface StepCircleProps {
  index: number
  state: SetupStepState
}

function StepCircle({ index, state }: StepCircleProps) {
  const circleClassName = `${styles.circle} ${styles[state]}`
  let content: React.ReactNode = index + 1

  if (state === "complete") {
    content = <Check size={CHECK_ICON_SIZE} strokeWidth={3} aria-hidden="true" />
  } else if (state === "has_errors") {
    content = ERROR_MARK
  }

  return <span className={circleClassName}>{content}</span>
}

export default function SetupStepper({ currentStep, states, onSelect }: SetupStepperProps) {
  const handleSelect = (event: React.MouseEvent<HTMLButtonElement>) => {
    onSelect(event.currentTarget.dataset.stepId as SetupStepId)
  }

  return (
    <ol className={styles.list}>
      {SETUP_STEPS.map((step, index) => {
        const state = states[step.id]
        const isCurrent = step.id === currentStep
        const itemClassName = isCurrent ? `${styles.item} ${styles.current}` : styles.item
        const accessibleLabel = `${step.label}, ${STATE_LABELS[state]}`

        return (
          <li key={step.id} className={styles.entry}>
            <button
              type="button"
              className={itemClassName}
              data-step-id={step.id}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={accessibleLabel}
              onClick={handleSelect}>
              <StepCircle index={index} state={state} />
              <span className={styles.text}>
                <span className={styles.label}>{step.label}</span>
                <span className={styles.state}>{STATE_LABELS[state]}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
