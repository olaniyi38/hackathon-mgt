import { Plus, Trash2 } from "lucide-react"
import { useCallback, useState } from "react"

import { createRecordId } from "~/features/events/defaults"
import {
  ERROR_KEYS,
  TEAM_SIZE_LIMIT,
  validateParticipation,
} from "~/features/events/setupValidation"
import type { ApplicationQuestion, EligibilityRule } from "~/features/events/types"
import { Button } from "~/shadcn/ui/button"
import { Checkbox } from "~/shadcn/ui/checkbox"
import { Input } from "~/shadcn/ui/input"

import CheckboxTile from "../../components/CheckboxTile"
import NumberStepper from "../../components/NumberStepper"
import SetupCard from "../../components/SetupCard"
import ToggleRow from "../../components/ToggleRow"
import type { StepProps } from "../../types"
import styles from "./styles.module.css"

const ICON_SIZE = 16
const MIN_TEAM_SIZE_FLOOR = 1
const QUESTION_PLACEHOLDER = "Enter a question"
const RULE_PLACEHOLDER = "Describe the requirement"

interface QuestionPanelProps {
  question: ApplicationQuestion
  canRemove: boolean
  onTextChange: (id: string, text: string) => void
  onRequiredChange: (id: string, required: boolean) => void
  onRemove: (id: string) => void
}

function QuestionPanel({
  question,
  canRemove,
  onTextChange,
  onRequiredChange,
  onRemove,
}: QuestionPanelProps) {
  const { id } = question

  const handleTextChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onTextChange(id, event.target.value)
    },
    [id, onTextChange],
  )

  const handleRequiredChange = useCallback(
    (required: boolean) => {
      onRequiredChange(id, required)
    },
    [id, onRequiredChange],
  )

  const handleRemove = useCallback(() => {
    onRemove(id)
  }, [id, onRemove])

  return (
    <div className={styles.question}>
      <div className={styles.questionTop}>
        <Input
          name={`question-${id}`}
          value={question.text}
          onChange={handleTextChange}
          placeholder={QUESTION_PLACEHOLDER}
          className={styles.questionInput}
          aria-label="Application question"
          autoComplete="off"
        />
        {canRemove && (
          <button
            type="button"
            className={styles.remove}
            onClick={handleRemove}
            aria-label="Remove question">
            <Trash2 size={ICON_SIZE} aria-hidden="true" />
          </button>
        )}
      </div>
      <label className={styles.required}>
        <Checkbox
          checked={question.required}
          onCheckedChange={handleRequiredChange}
          className={styles.requiredBox}
        />
        Required question
      </label>
    </div>
  )
}

export default function ParticipationStep({ event, onChange, showAllErrors }: StepProps) {
  const [questionsTouched, setQuestionsTouched] = useState(false)
  const errors = validateParticipation(event)
  const questionsError =
    showAllErrors || questionsTouched ? errors[ERROR_KEYS.questions] : undefined

  const updateQuestions = useCallback(
    (questions: ApplicationQuestion[]) => {
      setQuestionsTouched(true)
      onChange({ questions })
    },
    [onChange],
  )

  const handleQuestionText = useCallback(
    (id: string, text: string) => {
      updateQuestions(event.questions.map((q) => (q.id === id ? { ...q, text } : q)))
    },
    [event.questions, updateQuestions],
  )

  const handleQuestionRequired = useCallback(
    (id: string, required: boolean) => {
      updateQuestions(event.questions.map((q) => (q.id === id ? { ...q, required } : q)))
    },
    [event.questions, updateQuestions],
  )

  const handleQuestionRemove = useCallback(
    (id: string) => {
      updateQuestions(event.questions.filter((q) => q.id !== id))
    },
    [event.questions, updateQuestions],
  )

  const handleAddQuestion = useCallback(() => {
    updateQuestions([
      ...event.questions,
      { id: createRecordId("question"), text: "", required: true },
    ])
  }, [event.questions, updateQuestions])

  const updateRules = useCallback(
    (eligibility: EligibilityRule[]) => {
      onChange({ eligibility })
    },
    [onChange],
  )

  const handleRuleChecked = useCallback(
    (id: string, enabled: boolean) => {
      updateRules(event.eligibility.map((rule) => (rule.id === id ? { ...rule, enabled } : rule)))
    },
    [event.eligibility, updateRules],
  )

  const handleRuleLabel = useCallback(
    (id: string, label: string) => {
      updateRules(event.eligibility.map((rule) => (rule.id === id ? { ...rule, label } : rule)))
    },
    [event.eligibility, updateRules],
  )

  const handleRuleRemove = useCallback(
    (id: string) => {
      updateRules(event.eligibility.filter((rule) => rule.id !== id))
    },
    [event.eligibility, updateRules],
  )

  const handleAddRule = useCallback(() => {
    updateRules([
      ...event.eligibility,
      { id: createRecordId("rule"), label: "", enabled: true, isCustom: true },
    ])
  }, [event.eligibility, updateRules])

  const handleManualReview = useCallback(
    (manualReview: boolean) => {
      onChange({ manualReview })
    },
    [onChange],
  )

  const handleAllowTeams = useCallback(
    (allowTeams: boolean) => {
      onChange({ allowTeams })
    },
    [onChange],
  )

  const handleMinTeamSize = useCallback(
    (minTeamSize: number) => {
      onChange({ minTeamSize })
    },
    [onChange],
  )

  const handleMaxTeamSize = useCallback(
    (maxTeamSize: number) => {
      onChange({ maxTeamSize })
    },
    [onChange],
  )

  const handleInvitations = useCallback(
    (participantInvitations: boolean) => {
      onChange({ participantInvitations })
    },
    [onChange],
  )

  const canRemoveQuestion = event.questions.length > 1

  return (
    <div className={styles.stack}>
      <SetupCard
        title="Application questions"
        description="Ask only what organizers need to review an application.">
        <div className={styles.questions}>
          {event.questions.map((question) => (
            <QuestionPanel
              key={question.id}
              question={question}
              canRemove={canRemoveQuestion}
              onTextChange={handleQuestionText}
              onRequiredChange={handleQuestionRequired}
              onRemove={handleQuestionRemove}
            />
          ))}
        </div>
        {questionsError && <p className={styles.error}>{questionsError}</p>}
        <Button type="button" variant="outline" className={styles.add} onClick={handleAddQuestion}>
          <Plus size={ICON_SIZE} aria-hidden="true" />
          Add question
        </Button>
      </SetupCard>
      <SetupCard
        title="Eligibility requirements"
        description="Applicants must confirm each selected requirement.">
        <div className={styles.tiles}>
          {event.eligibility.map((rule) => (
            <CheckboxTile
              key={rule.id}
              id={rule.id}
              label={rule.label}
              checked={rule.enabled}
              editable={rule.isCustom}
              placeholder={RULE_PLACEHOLDER}
              onCheckedChange={handleRuleChecked}
              onLabelChange={handleRuleLabel}
              onRemove={handleRuleRemove}
            />
          ))}
        </div>
        <Button type="button" variant="outline" className={styles.add} onClick={handleAddRule}>
          <Plus size={ICON_SIZE} aria-hidden="true" />
          Add custom rule
        </Button>
      </SetupCard>
      <SetupCard title="Application review">
        <ToggleRow
          id="manual-review"
          label="Manual review by organizers"
          helper="When off, eligible applications are approved automatically."
          checked={event.manualReview}
          onCheckedChange={handleManualReview}
        />
      </SetupCard>
      <SetupCard title="Team rules">
        <div className={styles.rules}>
          <ToggleRow
            id="allow-teams"
            label="Allow teams"
            helper="Participants can work together on one submission."
            checked={event.allowTeams}
            onCheckedChange={handleAllowTeams}
          />
          {event.allowTeams && (
            <>
              <hr className={styles.divider} />
              <NumberStepper
                id="min-team-size"
                label="Minimum team size"
                helper="Teams below this size can't submit."
                value={event.minTeamSize}
                min={MIN_TEAM_SIZE_FLOOR}
                max={event.maxTeamSize}
                onChange={handleMinTeamSize}
              />
              <hr className={styles.divider} />
              <NumberStepper
                id="max-team-size"
                label="Maximum team size"
                helper="Including the team creator."
                value={event.maxTeamSize}
                min={event.minTeamSize}
                max={TEAM_SIZE_LIMIT}
                onChange={handleMaxTeamSize}
              />
              <hr className={styles.divider} />
              <ToggleRow
                id="participant-invitations"
                label="Participant invitations"
                helper="Allow approved participants to invite teammates."
                checked={event.participantInvitations}
                onCheckedChange={handleInvitations}
              />
            </>
          )}
        </div>
      </SetupCard>
    </div>
  )
}
