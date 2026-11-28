import { useCallback } from "react"

import { isHexColor } from "~/util/branding"

import styles from "./styles.module.css"

const FALLBACK_SWATCH = "#ffffff"

interface ColorFieldProps {
  id: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  errorId?: string
}

export default function ColorField({ id, value, onChange, invalid, errorId }: ColorFieldProps) {
  const swatchColor = isHexColor(value) ? value : FALLBACK_SWATCH
  const tileClassName = invalid ? `${styles.tile} ${styles.invalid}` : styles.tile

  const handleTextChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value)
    },
    [onChange],
  )

  const handlePickerChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value.toUpperCase())
    },
    [onChange],
  )

  return (
    <div className={tileClassName}>
      <label className={styles.swatchLabel}>
        <span className={styles.swatch} style={{ backgroundColor: swatchColor }} />
        <input
          type="color"
          className={styles.picker}
          value={swatchColor}
          onChange={handlePickerChange}
          aria-label="Pick a colour"
        />
      </label>
      <input
        id={id}
        name="brandColor"
        type="text"
        value={value}
        onChange={handleTextChange}
        className={styles.text}
        maxLength={7}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
      />
    </div>
  )
}
