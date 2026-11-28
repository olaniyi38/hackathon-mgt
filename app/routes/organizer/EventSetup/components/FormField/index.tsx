import type { ReactNode } from "react"

import styles from "./styles.module.css"

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  helper?: string
  error?: string
  children: ReactNode
}

/**
 * Builds the id of a field's error message so inputs can reference it.
 * @param fieldId - Id of the input.
 * @return The id for the error paragraph.
 */
export function getErrorId(fieldId: string): string {
  return `${fieldId}-error`
}

export default function FormField({
  id,
  label,
  required,
  helper,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>
      {children}
      {helper && !error && <p className={styles.helper}>{helper}</p>}
      {error && (
        <p id={getErrorId(id)} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
