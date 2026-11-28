import { Plus } from "lucide-react"
import { useCallback, useState } from "react"

import DatePicker from "~/components/DatePicker"
import InviteDialog from "~/components/InviteDialog"
import { createRecordId } from "~/features/events/defaults"
import { ERROR_KEYS, requirementKey, validateSubmissions } from "~/features/events/setupValidation"
import type { JudgingCriterion, SubmissionRequirement } from "~/features/events/types"
import type { Member } from "~/features/people/types"
import { useMembersQuery } from "~/hooks/usePeople"

import CheckboxTile from "../../components/CheckboxTile"
import CriteriaEditor from "../../components/CriteriaEditor"
import FormField from "../../components/FormField"
import JudgePicker from "../../components/JudgePicker"
import SetupCard from "../../components/SetupCard"
import type { StepProps } from "../../types"
import styles from "./styles.module.css"

const ICON_SIZE = 16
const FIELD_PLACEHOLDER = "Name this field"
const DEADLINE_ID = "submission-deadline"
const DEADLINE_HELPER = "Same as the Submissions deadline in Event details."
const JUDGE_ROLE = "judge"

export default function SubmissionsStep({ event, onChange, showAllErrors }: StepProps) {
  const [inviteOpen, setInviteOpen] = useState(false)
  const membersQuery = useMembersQuery()
  const errors = validateSubmissions(event)
  const requirementsError = showAllErrors ? errors[ERROR_KEYS.requirements] : undefined
  const deadlineError = showAllErrors ? errors[ERROR_KEYS.submissionDeadline] : undefined
  const judges = (membersQuery.data ?? []).filter((member) => member.role === JUDGE_ROLE)

  const updateRequirements = useCallback(
    (requirements: SubmissionRequirement[]) => {
      onChange({ requirements })
    },
    [onChange],
  )

  const handleRequirementChecked = useCallback(
    (id: string, enabled: boolean) => {
      updateRequirements(
        event.requirements.map((item) => (item.id === id ? { ...item, enabled } : item)),
      )
    },
    [event.requirements, updateRequirements],
  )

  const handleRequirementLabel = useCallback(
    (id: string, label: string) => {
      updateRequirements(
        event.requirements.map((item) => (item.id === id ? { ...item, label } : item)),
      )
    },
    [event.requirements, updateRequirements],
  )

  const handleRequirementRemove = useCallback(
    (id: string) => {
      updateRequirements(event.requirements.filter((item) => item.id !== id))
    },
    [event.requirements, updateRequirements],
  )

  const handleAddRequirement = useCallback(() => {
    updateRequirements([
      ...event.requirements,
      { id: createRecordId("requirement"), label: "", enabled: true, isCustom: true },
    ])
  }, [event.requirements, updateRequirements])

  const handleDeadlineChange = useCallback(
    (value: string | null) => {
      onChange({ deadlines: { ...event.deadlines, submissions: value } })
    },
    [event.deadlines, onChange],
  )

  const handleCriteriaChange = useCallback(
    (criteria: JudgingCriterion[]) => {
      onChange({ criteria })
    },
    [onChange],
  )

  const handleJudgesChange = useCallback(
    (judgeIds: string[]) => {
      onChange({ judgeIds })
    },
    [onChange],
  )

  const handleInviteClick = useCallback(() => {
    setInviteOpen(true)
  }, [])

  const handleInvited = useCallback(
    (member: Member) => {
      onChange({ judgeIds: [...event.judgeIds, member.id] })
    },
    [event.judgeIds, onChange],
  )

  return (
    <div className={styles.stack}>
      <SetupCard
        title="Submission requirements"
        description="Choose the bounded set of items every team must provide.">
        <div className={styles.tiles}>
          {event.requirements.map((requirement) => (
            <CheckboxTile
              key={requirement.id}
              id={requirement.id}
              label={requirement.label}
              checked={requirement.enabled}
              editable={requirement.isCustom}
              placeholder={FIELD_PLACEHOLDER}
              invalid={Boolean(showAllErrors && errors[requirementKey(requirement.id)])}
              onCheckedChange={handleRequirementChecked}
              onLabelChange={handleRequirementLabel}
              onRemove={handleRequirementRemove}
            />
          ))}
          <button type="button" className={styles.addTile} onClick={handleAddRequirement}>
            <Plus size={ICON_SIZE} aria-hidden="true" />
            Add custom field
          </button>
        </div>
        {requirementsError && <p className={styles.error}>{requirementsError}</p>}
        <div className={styles.deadline}>
          <FormField
            id={DEADLINE_ID}
            label="Submission deadline"
            required
            helper={DEADLINE_HELPER}
            error={deadlineError}>
            <DatePicker
              id={DEADLINE_ID}
              value={event.deadlines.submissions}
              onChange={handleDeadlineChange}
              placeholder="Select date"
              format="long"
              invalid={Boolean(deadlineError)}
            />
          </FormField>
        </div>
      </SetupCard>
      <SetupCard
        title="Judging criteria"
        description="Scores are calculated from the maximum score and weight.">
        <CriteriaEditor
          criteria={event.criteria}
          errors={errors}
          showErrors={showAllErrors}
          onChange={handleCriteriaChange}
        />
      </SetupCard>
      <SetupCard
        title="Judges"
        description="Select people with Judge access, or invite someone by email.">
        <JudgePicker
          judges={judges}
          selectedIds={event.judgeIds}
          onSelectionChange={handleJudgesChange}
          onInviteClick={handleInviteClick}
        />
      </SetupCard>
      <InviteDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        lockedRole={JUDGE_ROLE}
        onInvited={handleInvited}
      />
    </div>
  )
}
