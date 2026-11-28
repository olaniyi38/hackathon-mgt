import { Eye, Plus, Trash2 } from "lucide-react"
import { useCallback, useState } from "react"

import DatePicker from "~/components/DatePicker"
import { createRecordId } from "~/features/events/defaults"
import { EVENT_FORMAT_OPTIONS } from "~/features/events/format"
import { ERROR_KEYS, validateDetails } from "~/features/events/setupValidation"
import type { EventFormat, EventDeadlines, Track } from "~/features/events/types"
import { useCompanyQuery } from "~/hooks/useCompany"
import { Button } from "~/shadcn/ui/button"
import { Dialog, DialogContent, DialogTitle } from "~/shadcn/ui/dialog"
import { Input } from "~/shadcn/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"
import { Textarea } from "~/shadcn/ui/textarea"
import { isHexColor } from "~/util/branding"

import ColorField from "../../components/ColorField"
import EventPreviewCard from "../../components/EventPreviewCard"
import FormField, { getErrorId } from "../../components/FormField"
import LogoUpload from "../../components/LogoUpload"
import SetupCard from "../../components/SetupCard"
import type { StepProps } from "../../types"
import styles from "./styles.module.css"

const PREVIEW_ICON_SIZE = 16
const TRACK_NAME_PREFIX = "track-name-"
const TRACK_DESCRIPTION_PREFIX = "track-description-"
const COLOR_ERROR = "Enter a colour like #1A4CDB."
const COLOR_ERROR_ID = "event-color-error"
const DATE_PLACEHOLDER = "Select"
const SHORT_DATE_PLACEHOLDER = "Select"

type DeadlineKey = keyof EventDeadlines

const DEADLINE_FIELDS: { key: DeadlineKey; label: string }[] = [
  { key: "applications", label: "Applications" },
  { key: "submissions", label: "Submissions" },
  { key: "judging", label: "Judging" },
  { key: "results", label: "Results" },
]

/**
 * Builds a blank challenge track.
 * @return A track with a new id and empty text.
 */
function createTrack(): Track {
  return { id: createRecordId("track"), name: "", description: "" }
}

interface DeadlineFieldProps {
  deadlineKey: DeadlineKey
  label: string
  value: string | null
  error: string | undefined
  onChange: (key: DeadlineKey, value: string | null) => void
}

function DeadlineField({ deadlineKey, label, value, error, onChange }: DeadlineFieldProps) {
  const fieldId = `event-deadline-${deadlineKey}`

  const handleChange = useCallback(
    (nextValue: string | null) => {
      onChange(deadlineKey, nextValue)
    },
    [deadlineKey, onChange],
  )

  return (
    <FormField id={fieldId} label={label} error={error}>
      <div className={styles.deadline}>
        <DatePicker
          id={fieldId}
          value={value}
          onChange={handleChange}
          placeholder={SHORT_DATE_PLACEHOLDER}
          format="short"
          compact
          invalid={Boolean(error)}
        />
      </div>
    </FormField>
  )
}

export default function DetailsStep({ event, onChange, showAllErrors }: StepProps) {
  const [touched, setTouched] = useState<Set<string>>(() => new Set())
  const [previewOpen, setPreviewOpen] = useState(false)
  const [colorTouched, setColorTouched] = useState(false)
  const [colorText, setColorText] = useState(event.brandColor)
  const companyQuery = useCompanyQuery()
  const company = companyQuery.data
  const errors = validateDetails(event)
  const colorError = !isHexColor(colorText) && (colorTouched || showAllErrors) ? COLOR_ERROR : ""

  const markTouched = useCallback((key: string) => {
    setTouched((previous) => new Set(previous).add(key))
  }, [])

  const getError = (key: string): string | undefined => {
    return showAllErrors || touched.has(key) ? errors[key] : undefined
  }

  const handleTextChange = (changed: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = changed.target
    markTouched(name)
    onChange({ [name]: value })
  }

  const handleStartDateChange = useCallback(
    (value: string | null) => {
      markTouched(ERROR_KEYS.startDate)
      onChange({ startDate: value })
    },
    [markTouched, onChange],
  )

  const handleEndDateChange = useCallback(
    (value: string | null) => {
      markTouched(ERROR_KEYS.endDate)
      onChange({ endDate: value })
    },
    [markTouched, onChange],
  )

  const handleFormatChange = useCallback(
    (value: EventFormat | null) => {
      if (value) {
        onChange({ format: value })
      }
    },
    [onChange],
  )

  const handleDeadlineChange = useCallback(
    (key: DeadlineKey, value: string | null) => {
      markTouched(key)
      onChange({ deadlines: { ...event.deadlines, [key]: value } })
    },
    [event.deadlines, markTouched, onChange],
  )

  const handleTrackChange = (
    changed: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = changed.target
    const isName = name.startsWith(TRACK_NAME_PREFIX)
    const trackId = name.slice((isName ? TRACK_NAME_PREFIX : TRACK_DESCRIPTION_PREFIX).length)
    const field = isName ? "name" : "description"

    markTouched(ERROR_KEYS.tracks)
    onChange({
      tracks: event.tracks.map((track) =>
        track.id === trackId ? { ...track, [field]: value } : track,
      ),
    })
  }

  const handleAddTrack = useCallback(() => {
    onChange({ tracks: [...event.tracks, createTrack()] })
  }, [event.tracks, onChange])

  const handleRemoveTrack = (clicked: React.MouseEvent<HTMLButtonElement>) => {
    const trackId = clicked.currentTarget.dataset.trackId
    onChange({ tracks: event.tracks.filter((track) => track.id !== trackId) })
  }

  const handleLogoChange = useCallback(
    (dataUrl: string | null) => {
      onChange({ logoDataUrl: dataUrl })
    },
    [onChange],
  )

  const handleColorChange = useCallback(
    (value: string) => {
      setColorText(value)
      setColorTouched(true)

      if (isHexColor(value)) {
        onChange({ brandColor: value.toUpperCase() })
      }
    },
    [onChange],
  )

  const handleOpenPreview = useCallback(() => {
    setPreviewOpen(true)
  }, [])

  const hasManyTracks = event.tracks.length > 1
  const tracksError = getError(ERROR_KEYS.tracks)
  const nameError = getError(ERROR_KEYS.name)
  const descriptionError = getError(ERROR_KEYS.description)
  const startError = getError(ERROR_KEYS.startDate)
  const endError = getError(ERROR_KEYS.endDate)

  return (
    <div className={styles.layout}>
      <div className={styles.form}>
        <Button
          type="button"
          variant="outline"
          className={styles.previewButton}
          onClick={handleOpenPreview}>
          <Eye size={PREVIEW_ICON_SIZE} aria-hidden="true" />
          Preview event page
        </Button>
        <SetupCard
          title="Event details"
          description="Add the information people need to understand your event."
          narrowDescription>
          <FormField id="event-name" label="Event name" required error={nameError}>
            <Input
              id="event-name"
              name="name"
              value={event.name}
              onChange={handleTextChange}
              className={styles.input}
              aria-invalid={Boolean(nameError) || undefined}
              aria-describedby={nameError ? getErrorId("event-name") : undefined}
              autoComplete="off"
            />
          </FormField>
          <FormField
            id="event-description"
            label="Description"
            required
            helper="Shown on the shareable event page."
            error={descriptionError}>
            <Textarea
              id="event-description"
              name="description"
              rows={4}
              value={event.description}
              onChange={handleTextChange}
              className={styles.textarea}
              aria-invalid={Boolean(descriptionError) || undefined}
              aria-describedby={descriptionError ? getErrorId("event-description") : undefined}
            />
          </FormField>
          <div className={styles.dateRow}>
            <FormField id="event-start" label="Start date" required error={startError}>
              <div className={styles.date}>
                <DatePicker
                  id="event-start"
                  value={event.startDate}
                  onChange={handleStartDateChange}
                  placeholder={DATE_PLACEHOLDER}
                  format="long"
                  compact
                  invalid={Boolean(startError)}
                />
              </div>
            </FormField>
            <FormField id="event-end" label="End date" required error={endError}>
              <div className={styles.date}>
                <DatePicker
                  id="event-end"
                  value={event.endDate}
                  onChange={handleEndDateChange}
                  placeholder={DATE_PLACEHOLDER}
                  format="long"
                  compact
                  invalid={Boolean(endError)}
                />
              </div>
            </FormField>
            <FormField id="event-format" label="Format">
              <Select
                items={EVENT_FORMAT_OPTIONS}
                value={event.format}
                onValueChange={handleFormatChange}>
                <SelectTrigger id="event-format" className={styles.format}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_FORMAT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>
        </SetupCard>
        <SetupCard
          title="Key deadlines"
          description="You can adjust these while the event is still a draft."
          narrowDescription>
          <div className={styles.deadlines}>
            {DEADLINE_FIELDS.map((deadline) => (
              <DeadlineField
                key={deadline.key}
                deadlineKey={deadline.key}
                label={deadline.label}
                value={event.deadlines[deadline.key]}
                error={getError(deadline.key)}
                onChange={handleDeadlineChange}
              />
            ))}
          </div>
        </SetupCard>
        <SetupCard
          title="Challenge tracks"
          description="Use one track for a simple event, or add more for distinct challenges."
          narrowDescription>
          <div className={styles.tracks}>
            {event.tracks.map((track, index) => (
              <div key={track.id} className={styles.track}>
                <div className={styles.trackHead}>
                  <span className={styles.trackLabel}>TRACK {index + 1}</span>
                  {hasManyTracks && (
                    <button
                      type="button"
                      className={styles.trackRemove}
                      data-track-id={track.id}
                      aria-label={`Remove track ${index + 1}`}
                      onClick={handleRemoveTrack}>
                      <Trash2 size={PREVIEW_ICON_SIZE} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <Input
                  name={`${TRACK_NAME_PREFIX}${track.id}`}
                  value={track.name}
                  onChange={handleTrackChange}
                  className={styles.input}
                  aria-label={`Track ${index + 1} name`}
                  aria-invalid={Boolean(tracksError) || undefined}
                  autoComplete="off"
                />
                <Textarea
                  name={`${TRACK_DESCRIPTION_PREFIX}${track.id}`}
                  value={track.description}
                  onChange={handleTrackChange}
                  placeholder="Describe this challenge track"
                  rows={3}
                  className={styles.textarea}
                  aria-label={`Track ${index + 1} description`}
                />
              </div>
            ))}
          </div>
          {tracksError && <p className={styles.error}>{tracksError}</p>}
          <Button
            type="button"
            variant="outline"
            className={styles.addTrack}
            onClick={handleAddTrack}>
            <Plus size={PREVIEW_ICON_SIZE} aria-hidden="true" />
            Add track
          </Button>
        </SetupCard>
        <SetupCard title="Event branding">
          <div className={styles.branding}>
            <FormField id="event-logo" label="Event logo">
              <LogoUpload id="event-logo" value={event.logoDataUrl} onChange={handleLogoChange} />
            </FormField>
            <FormField id="event-color" label="Brand color" error={colorError}>
              <ColorField
                id="event-color"
                value={colorText}
                onChange={handleColorChange}
                invalid={Boolean(colorError)}
                errorId={COLOR_ERROR_ID}
              />
            </FormField>
          </div>
        </SetupCard>
      </div>
      <aside className={styles.preview}>
        <div className={styles.previewHead}>
          <span className={styles.previewTitle}>Live preview</span>
          <button type="button" className={styles.previewLink} onClick={handleOpenPreview}>
            <Eye size={PREVIEW_ICON_SIZE - 2} aria-hidden="true" />
            Event page
          </button>
        </div>
        <EventPreviewCard event={event} company={company} variant="draft" />
      </aside>
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className={styles.dialog}>
          <DialogTitle className={styles.dialogTitle}>Event page preview</DialogTitle>
          <EventPreviewCard event={event} company={company} variant="draft" />
        </DialogContent>
      </Dialog>
    </div>
  )
}
