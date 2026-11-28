import { Plus, Trash2 } from "lucide-react"
import { useCallback } from "react"

import { createRecordId } from "~/features/events/defaults"
import {
  criterionNameKey,
  criterionScoreKey,
  ERROR_KEYS,
  getTotalWeight,
  TOTAL_WEIGHT,
  type FieldErrors,
} from "~/features/events/setupValidation"
import type { JudgingCriterion } from "~/features/events/types"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"

import styles from "./styles.module.css"

const ICON_SIZE = 16
const DEFAULT_MAX_SCORE = 10
const DEFAULT_WEIGHT = 0

type NumericField = "maxScore" | "weight"

interface CriteriaEditorProps {
  criteria: JudgingCriterion[]
  errors: FieldErrors
  /** Errors are hidden until the field has been touched or the step was visited before. */
  showErrors: boolean
  onChange: (criteria: JudgingCriterion[]) => void
}

interface CriterionRowProps {
  criterion: JudgingCriterion
  canRemove: boolean
  nameError?: string
  scoreError?: string
  onFieldChange: (id: string, field: keyof JudgingCriterion, value: string | number) => void
  onRemove: (id: string) => void
}

/**
 * Converts a numeric input's text to a number; empty text becomes 0 so validation flags it.
 * @param text - Raw input value.
 * @return The parsed number.
 */
function parseNumber(text: string): number {
  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : 0
}

function CriterionRow({
  criterion,
  canRemove,
  nameError,
  scoreError,
  onFieldChange,
  onRemove,
}: CriterionRowProps) {
  const { id } = criterion

  const handleTextChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFieldChange(id, event.target.name as keyof JudgingCriterion, event.target.value)
    },
    [id, onFieldChange],
  )

  const handleNumberChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onFieldChange(id, event.target.name as NumericField, parseNumber(event.target.value))
    },
    [id, onFieldChange],
  )

  const handleRemove = useCallback(() => {
    onRemove(id)
  }, [id, onRemove])

  return (
    <div className={styles.row}>
      <div className={`${styles.cell} ${styles.nameCell}`}>
        <span className={styles.mobileLabel}>Criterion</span>
        <Input
          name="name"
          value={criterion.name}
          onChange={handleTextChange}
          placeholder="Name"
          className={styles.input}
          aria-label="Criterion name"
          aria-invalid={nameError ? true : undefined}
          title={nameError}
          autoComplete="off"
        />
      </div>
      <div className={`${styles.cell} ${styles.descriptionCell}`}>
        <span className={styles.mobileLabel}>Description</span>
        <Input
          name="description"
          value={criterion.description}
          onChange={handleTextChange}
          placeholder="Description"
          className={styles.input}
          aria-label="Criterion description"
          autoComplete="off"
        />
      </div>
      <div className={`${styles.cell} ${styles.numberCell}`}>
        <span className={styles.mobileLabel}>Max score</span>
        <Input
          name="maxScore"
          type="number"
          min={1}
          value={criterion.maxScore}
          onChange={handleNumberChange}
          className={styles.input}
          aria-label="Max score"
          aria-invalid={scoreError ? true : undefined}
          title={scoreError}
        />
      </div>
      <div className={`${styles.cell} ${styles.numberCell}`}>
        <span className={styles.mobileLabel}>Weight</span>
        <div className={styles.weightWrap}>
          <Input
            name="weight"
            type="number"
            min={0}
            value={criterion.weight}
            onChange={handleNumberChange}
            className={`${styles.input} ${styles.weightInput}`}
            aria-label="Weight"
          />
          <span className={styles.suffix} aria-hidden="true">
            %
          </span>
        </div>
      </div>
      <button
        type="button"
        className={styles.remove}
        onClick={handleRemove}
        disabled={!canRemove}
        aria-label="Remove criterion">
        <Trash2 size={ICON_SIZE} aria-hidden="true" />
      </button>
    </div>
  )
}

export default function CriteriaEditor({
  criteria,
  errors,
  showErrors,
  onChange,
}: CriteriaEditorProps) {
  const totalWeight = getTotalWeight({ criteria })
  const isTotalValid = totalWeight === TOTAL_WEIGHT
  const totalClassName = isTotalValid ? styles.totalOk : styles.totalBad
  const criteriaError = showErrors ? errors[ERROR_KEYS.criteria] : undefined
  const canRemove = criteria.length > 1

  const handleFieldChange = useCallback(
    (id: string, field: keyof JudgingCriterion, value: string | number) => {
      onChange(
        criteria.map((criterion) =>
          criterion.id === id ? { ...criterion, [field]: value } : criterion,
        ),
      )
    },
    [criteria, onChange],
  )

  const handleRemove = useCallback(
    (id: string) => {
      onChange(criteria.filter((criterion) => criterion.id !== id))
    },
    [criteria, onChange],
  )

  const handleAdd = useCallback(() => {
    onChange([
      ...criteria,
      {
        id: createRecordId("criterion"),
        name: "",
        description: "",
        maxScore: DEFAULT_MAX_SCORE,
        weight: DEFAULT_WEIGHT,
      },
    ])
  }, [criteria, onChange])

  return (
    <div className={styles.editor}>
      <div className={styles.head} aria-hidden="true">
        <span className={styles.nameCell}>Criterion</span>
        <span className={styles.descriptionCell}>Description</span>
        <span className={styles.numberCell}>Max score</span>
        <span className={styles.numberCell}>Weight</span>
      </div>
      {criteria.map((criterion) => (
        <CriterionRow
          key={criterion.id}
          criterion={criterion}
          canRemove={canRemove}
          nameError={showErrors ? errors[criterionNameKey(criterion.id)] : undefined}
          scoreError={showErrors ? errors[criterionScoreKey(criterion.id)] : undefined}
          onFieldChange={handleFieldChange}
          onRemove={handleRemove}
        />
      ))}
      {criteriaError && <p className={styles.error}>{criteriaError}</p>}
      <div className={styles.footer}>
        <Button type="button" variant="outline" className={styles.add} onClick={handleAdd}>
          <Plus size={ICON_SIZE} aria-hidden="true" />
          Add criteria
        </Button>
        <p className={`${styles.total} ${totalClassName}`} aria-live="polite">
          Total weight: {totalWeight}%{!isTotalValid && ` – must equal ${TOTAL_WEIGHT}%`}
        </p>
      </div>
    </div>
  )
}
