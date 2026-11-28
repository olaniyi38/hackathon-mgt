import { Minus, Plus } from "lucide-react"
import { useCallback } from "react"

import styles from "./styles.module.css"

const STEP_SIZE = 1
const ICON_SIZE = 14

interface NumberStepperProps {
  id: string
  label: string
  helper?: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export default function NumberStepper({
  id,
  label,
  helper,
  value,
  min,
  max,
  onChange,
}: NumberStepperProps) {
  const handleDecrease = useCallback(() => {
    onChange(Math.max(min, value - STEP_SIZE))
  }, [min, onChange, value])

  const handleIncrease = useCallback(() => {
    onChange(Math.min(max, value + STEP_SIZE))
  }, [max, onChange, value])

  return (
    <div className={styles.row}>
      <div className={styles.text}>
        <span id={`${id}-label`} className={styles.label}>
          {label}
        </span>
        {helper && <p className={styles.helper}>{helper}</p>}
      </div>
      <div className={styles.stepper} role="group" aria-labelledby={`${id}-label`}>
        <button
          type="button"
          className={styles.button}
          onClick={handleDecrease}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}>
          <Minus size={ICON_SIZE} aria-hidden="true" />
        </button>
        <output id={id} className={styles.value}>
          {value}
        </output>
        <button
          type="button"
          className={styles.button}
          onClick={handleIncrease}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}>
          <Plus size={ICON_SIZE} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
