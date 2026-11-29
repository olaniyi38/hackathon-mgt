import type { JudgingCriterion } from "~/features/events/types"

import styles from "./styles.module.css"

/** Criteria up to this max use a segmented button row; larger ones use a number input. */
export const SEGMENTED_MAX_SCORE = 10
const NUMBER_INPUT_STEP = 1

interface CriterionScoreFieldProps {
  criterion: JudgingCriterion
  /** Raw entered value; empty string when unscored. */
  value: string
  error?: string
  disabled: boolean
  onChange: (criterionId: string, value: string) => void
}

export default function CriterionScoreField({
  criterion,
  value,
  error,
  disabled,
  onChange,
}: CriterionScoreFieldProps) {
  const fieldId = `criterion-${criterion.id}`
  const errorId = `${fieldId}-error`
  const useSegments = criterion.maxScore <= SEGMENTED_MAX_SCORE
  const options = Array.from({ length: criterion.maxScore + 1 }, (_unused, index) => index)

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange(criterion.id, event.target.value)
  }

  return (
    <div className={styles.field} id={fieldId}>
      <div className={styles.head}>
        <div className={styles.text}>
          <span className={styles.name} id={`${fieldId}-label`}>
            {criterion.name}
          </span>
          <span className={styles.description}>{criterion.description}</span>
        </div>
        <span className={styles.max}>
          max {criterion.maxScore} · {criterion.weight}%
        </span>
      </div>
      {useSegments ? (
        <div
          className={styles.segments}
          role="radiogroup"
          aria-labelledby={`${fieldId}-label`}
          aria-describedby={error ? errorId : undefined}>
          {options.map((option) => {
            const isSelected = value === String(option)
            const className = isSelected ? `${styles.segment} ${styles.selected}` : styles.segment

            const handleClick = () => {
              onChange(criterion.id, String(option))
            }

            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled}
                className={className}
                onClick={handleClick}>
                {option}
              </button>
            )
          })}
        </div>
      ) : (
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={criterion.maxScore}
          step={NUMBER_INPUT_STEP}
          value={value}
          disabled={disabled}
          aria-labelledby={`${fieldId}-label`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={styles.numberInput}
          onChange={handleInputChange}
        />
      )}
      {error && (
        <p className={styles.error} id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
