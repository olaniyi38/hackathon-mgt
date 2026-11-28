import { useState, useCallback } from "react"

export function useFormFields<T>(initial: T) {
  const [values, setValues] = useState<T>(initial)

  // Direct setter: pass the field name and value yourself. Use for checkboxes,
  // sliders, dates, or any value that doesn't arrive via a text input event.
  const handleValueChange = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((previousValues) => ({ ...previousValues, [name]: value }) as T)
  }, [])

  // Event adapter: plug straight into onChange on inputs/textareas. Reads the
  // name/value off the event and delegates to handleValueChange.
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target
      handleValueChange(name as keyof T, value as T[keyof T])
    },
    [handleValueChange],
  )

  const reset = useCallback(() => setValues(initial), [initial])

  return { values, handleChange, handleValueChange, reset } as const
}
