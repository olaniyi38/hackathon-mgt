import { ArrowRight } from "lucide-react"

import { SETUP_STEPS, type SetupStepId } from "~/features/events/types"
import { Button } from "~/shadcn/ui/button"

import styles from "./styles.module.css"

const ARROW_ICON_SIZE = 16

interface SetupFooterProps {
  stepId: SetupStepId
  onBack: () => void
  onContinue: () => void
}

export default function SetupFooter({ stepId, onBack, onContinue }: SetupFooterProps) {
  const stepIndex = SETUP_STEPS.findIndex((step) => step.id === stepId)
  const isFirst = stepIndex === 0
  const isLast = stepIndex === SETUP_STEPS.length - 1

  return (
    <footer className={styles.footer}>
      <Button
        type="button"
        variant="secondary"
        className={styles.back}
        onClick={onBack}
        disabled={isFirst}>
        Back
      </Button>
      {!isLast && (
        <Button type="button" className={styles.next} onClick={onContinue}>
          Continue
          <ArrowRight size={ARROW_ICON_SIZE} aria-hidden="true" />
        </Button>
      )}
    </footer>
  )
}
