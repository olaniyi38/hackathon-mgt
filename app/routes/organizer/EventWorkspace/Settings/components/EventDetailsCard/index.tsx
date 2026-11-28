import { useState, type FormEvent } from "react"
import toast from "react-hot-toast"

import DatePicker from "~/components/DatePicker"
import {
  DESCRIPTION_MAX_LENGTH,
  ERROR_KEYS,
  NAME_MAX_LENGTH,
  validateDetails,
  type FieldErrors,
} from "~/features/events/setupValidation"
import type { EventDeadlines, HackathonEvent } from "~/features/events/types"
import { useFormFields } from "~/hooks/useFormFields"
import { useUpdatePublishedEvent } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Textarea } from "~/shadcn/ui/textarea"

import WorkspaceCard from "../../../components/WorkspaceCard"
import { hasDeadlinePassed, hasEventStarted } from "../../editable"
import styles from "./styles.module.css"

const DATE_PLACEHOLDER = "Select date"
const PASSED_HELPER = "This deadline has passed."
const STARTED_HELPER = "The event has already started."
const SAVED_MESSAGE = "Event updated"

interface DetailsValues {
  name: string
  description: string
  startDate: string | null
  endDate: string | null
  deadlines: EventDeadlines
}

interface EventDetailsCardProps {
  event: HackathonEvent
  now: Date
}

interface DeadlineFieldDefinition {
  key: keyof EventDeadlines
  label: string
  errorKey: string
}

const DEADLINE_FIELDS: DeadlineFieldDefinition[] = [
  { key: "applications", label: "Applications close", errorKey: ERROR_KEYS.applications },
  { key: "submissions", label: "Submissions close", errorKey: ERROR_KEYS.submissions },
  { key: "judging", label: "Judging ends", errorKey: ERROR_KEYS.judging },
  { key: "results", label: "Results announced", errorKey: ERROR_KEYS.results },
]

/**
 * Picks the editable detail fields from an event.
 * @param event - Saved event.
 * @return Form values mirroring the event.
 */
function toValues(event: HackathonEvent): DetailsValues {
  return {
    name: event.name,
    description: event.description,
    startDate: event.startDate,
    endDate: event.endDate,
    deadlines: { ...event.deadlines },
  }
}

/**
 * Tells whether the form differs from the saved values.
 * @param values - Current form values.
 * @param saved - Values of the saved event.
 * @return True when any field differs.
 */
function isDirty(values: DetailsValues, saved: DetailsValues): boolean {
  return JSON.stringify(values) !== JSON.stringify(saved)
}

export default function EventDetailsCard({ event, now }: EventDetailsCardProps) {
  const saved = toValues(event)
  const { values, handleChange, handleValueChange, reset } = useFormFields(saved)
  const [errors, setErrors] = useState<FieldErrors>({})
  const updateEvent = useUpdatePublishedEvent()
  const dirty = isDirty(values, saved)
  const startLocked = hasEventStarted(event, now)

  const handleStartChange = (value: string | null) => {
    handleValueChange("startDate", value)
  }

  const handleEndChange = (value: string | null) => {
    handleValueChange("endDate", value)
  }

  const handleDeadlineChange = (key: keyof EventDeadlines, value: string | null) => {
    handleValueChange("deadlines", { ...values.deadlines, [key]: value })
  }

  const handleDiscard = () => {
    reset()
    setErrors({})
  }

  const handleSubmit = (submitEvent: FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault()
    const nextErrors = validateDetails({ ...event, ...values })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    const patch = {
      name: values.name.trim(),
      description: values.description.trim(),
      startDate: values.startDate,
      endDate: values.endDate,
      deadlines: values.deadlines,
    }

    updateEvent
      .mutateAsync({ id: event.id, patch })
      .then(() => {
        toast.success(SAVED_MESSAGE)
      })
      .catch((error: Error) => {
        toast.error(error.message)
      })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <WorkspaceCard title="Event details" description="Changes apply to the published event.">
        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="settings-name" className={styles.label}>
              Event name
            </label>
            <Input
              id="settings-name"
              name="name"
              value={values.name}
              onChange={handleChange}
              maxLength={NAME_MAX_LENGTH}
              className={styles.input}
              aria-invalid={Boolean(errors[ERROR_KEYS.name]) || undefined}
              autoComplete="off"
            />
            {errors[ERROR_KEYS.name] && <p className={styles.error}>{errors[ERROR_KEYS.name]}</p>}
          </div>
          <div className={styles.field}>
            <label htmlFor="settings-description" className={styles.label}>
              Description
            </label>
            <Textarea
              id="settings-description"
              name="description"
              value={values.description}
              onChange={handleChange}
              maxLength={DESCRIPTION_MAX_LENGTH}
              className={styles.textarea}
              aria-invalid={Boolean(errors[ERROR_KEYS.description]) || undefined}
            />
            {errors[ERROR_KEYS.description] && (
              <p className={styles.error}>{errors[ERROR_KEYS.description]}</p>
            )}
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <span className={styles.label}>Start date</span>
              <div className={styles.date}>
                <DatePicker
                  id="settings-start"
                  value={values.startDate}
                  onChange={handleStartChange}
                  placeholder={DATE_PLACEHOLDER}
                  format="long"
                  invalid={Boolean(errors[ERROR_KEYS.startDate])}
                  disabled={startLocked}
                />
              </div>
              {startLocked && <p className={styles.helper}>{STARTED_HELPER}</p>}
              {errors[ERROR_KEYS.startDate] && (
                <p className={styles.error}>{errors[ERROR_KEYS.startDate]}</p>
              )}
            </div>
            <div className={styles.field}>
              <span className={styles.label}>End date</span>
              <div className={styles.date}>
                <DatePicker
                  id="settings-end"
                  value={values.endDate}
                  onChange={handleEndChange}
                  placeholder={DATE_PLACEHOLDER}
                  format="long"
                  invalid={Boolean(errors[ERROR_KEYS.endDate])}
                />
              </div>
              {errors[ERROR_KEYS.endDate] && (
                <p className={styles.error}>{errors[ERROR_KEYS.endDate]}</p>
              )}
            </div>
          </div>
          <h3 className={styles.subheading}>Key deadlines</h3>
          <div className={styles.deadlines}>
            {DEADLINE_FIELDS.map((field) => (
              <DeadlineField
                key={field.key}
                definition={field}
                value={values.deadlines[field.key]}
                savedValue={saved.deadlines[field.key]}
                now={now}
                error={errors[field.errorKey]}
                onChange={handleDeadlineChange}
              />
            ))}
          </div>
        </div>
        <div className={styles.footer}>
          <Button
            type="button"
            variant="outline"
            onClick={handleDiscard}
            disabled={!dirty || updateEvent.isPending}>
            Discard changes
          </Button>
          <Button type="submit" disabled={!dirty || updateEvent.isPending}>
            Save changes
          </Button>
        </div>
      </WorkspaceCard>
    </form>
  )
}

interface DeadlineFieldProps {
  definition: DeadlineFieldDefinition
  value: string | null
  savedValue: string | null
  now: Date
  error: string | undefined
  onChange: (key: keyof EventDeadlines, value: string | null) => void
}

function DeadlineField({
  definition,
  value,
  savedValue,
  now,
  error,
  onChange,
}: DeadlineFieldProps) {
  const fieldId = `settings-deadline-${definition.key}`
  const passed = hasDeadlinePassed(savedValue, now)

  const handleChange = (next: string | null) => {
    onChange(definition.key, next)
  }

  return (
    <div className={styles.field}>
      <span className={styles.label}>{definition.label}</span>
      <DatePicker
        id={fieldId}
        value={value}
        onChange={handleChange}
        placeholder={DATE_PLACEHOLDER}
        format="long"
        invalid={Boolean(error)}
        disabled={passed}
      />
      {passed && <p className={styles.helper}>{PASSED_HELPER}</p>}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
