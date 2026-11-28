import { useCallback, useState } from "react"
import { format, isValid, parse } from "date-fns"
import { CalendarDays } from "lucide-react"

import { Calendar } from "~/shadcn/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "~/shadcn/ui/popover"

import styles from "./styles.module.css"

export const ISO_DATE_FORMAT = "yyyy-MM-dd"
const DISPLAY_FORMATS = { long: "MMM d, yyyy", short: "MMM d" } as const
const CALENDAR_ICON_SIZE = 16

export type DatePickerFormat = keyof typeof DISPLAY_FORMATS

interface DatePickerProps {
  id: string
  value: string | null
  onChange: (value: string | null) => void
  placeholder: string
  format: DatePickerFormat
  invalid?: boolean
  /** Narrow trigger: no calendar icon, value kept on one line. */
  compact?: boolean
  /** Locks the trigger; used for dates that can no longer change. */
  disabled?: boolean
}

/**
 * Parses an ISO `yyyy-MM-dd` string as a local date.
 * @param value - ISO date string or null.
 * @return The date, or undefined when missing or invalid.
 */
function parseIsoDate(value: string | null): Date | undefined {
  if (!value) {
    return undefined
  }

  const parsed = parse(value, ISO_DATE_FORMAT, new Date())
  return isValid(parsed) ? parsed : undefined
}

export default function DatePicker({
  id,
  value,
  onChange,
  placeholder,
  format: displayFormat,
  invalid = false,
  compact = false,
  disabled = false,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = parseIsoDate(value)
  const label = selected ? format(selected, DISPLAY_FORMATS[displayFormat]) : placeholder
  const triggerClassName = compact ? `${styles.trigger} ${styles.compact}` : styles.trigger
  const labelClassName = selected ? styles.value : styles.placeholder

  const handleSelect = useCallback(
    (day: Date | undefined) => {
      onChange(day ? format(day, ISO_DATE_FORMAT) : null)
      setOpen(false)
    },
    [onChange],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            id={id}
            type="button"
            className={triggerClassName}
            aria-invalid={invalid || undefined}
            disabled={disabled}
          />
        }>
        <span className={labelClassName}>{label}</span>
        {!compact && (
          <CalendarDays size={CALENDAR_ICON_SIZE} className={styles.icon} aria-hidden="true" />
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className={styles.popover}>
        <Calendar
          mode="single"
          selected={selected}
          onSelect={handleSelect}
          defaultMonth={selected}
        />
      </PopoverContent>
    </Popover>
  )
}
