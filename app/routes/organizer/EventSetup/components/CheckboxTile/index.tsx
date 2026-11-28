import { Trash2 } from "lucide-react"
import { useCallback } from "react"

import { Checkbox } from "~/shadcn/ui/checkbox"

import styles from "./styles.module.css"

const TRASH_ICON_SIZE = 16

interface CheckboxTileProps {
  id: string
  label: string
  checked: boolean
  /** Custom tiles show a text input in place of the fixed label, plus a remove button. */
  editable?: boolean
  placeholder?: string
  invalid?: boolean
  onCheckedChange: (id: string, checked: boolean) => void
  onLabelChange?: (id: string, label: string) => void
  onRemove?: (id: string) => void
}

export default function CheckboxTile({
  id,
  label,
  checked,
  editable,
  placeholder,
  invalid,
  onCheckedChange,
  onLabelChange,
  onRemove,
}: CheckboxTileProps) {
  const inputId = `tile-${id}`

  const handleCheckedChange = useCallback(
    (nextChecked: boolean) => {
      onCheckedChange(id, nextChecked)
    },
    [id, onCheckedChange],
  )

  const handleLabelChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onLabelChange?.(id, event.target.value)
    },
    [id, onLabelChange],
  )

  const handleRemove = useCallback(() => {
    onRemove?.(id)
  }, [id, onRemove])

  const tileClassName = invalid ? `${styles.tile} ${styles.invalid}` : styles.tile

  return (
    <div className={tileClassName}>
      <Checkbox
        id={inputId}
        checked={checked}
        onCheckedChange={handleCheckedChange}
        className={styles.checkbox}
        aria-label={label || placeholder}
      />
      {editable ? (
        <>
          <input
            name={inputId}
            value={label}
            onChange={handleLabelChange}
            placeholder={placeholder}
            className={styles.input}
            aria-invalid={invalid || undefined}
            autoComplete="off"
          />
          <button
            type="button"
            className={styles.remove}
            onClick={handleRemove}
            aria-label="Remove">
            <Trash2 size={TRASH_ICON_SIZE} aria-hidden="true" />
          </button>
        </>
      ) : (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
    </div>
  )
}
