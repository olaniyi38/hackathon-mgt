import { ChevronLeft, TriangleAlert } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"
import toast from "react-hot-toast"
import { Link, useNavigate, useParams } from "react-router"

import ProjectLinks from "~/components/ProjectLinks"
import QueryError from "~/components/QueryError"
import { formatUtcTimestamp } from "~/features/events/deadlines"
import { isJudgingClosed, validateScoreInput } from "~/features/judging/assignments"
import { getWeightedScore } from "~/features/judging/scoring"
import { useFormFields } from "~/hooks/useFormFields"
import { useDebouncedCallback } from "~/hooks/useDebouncedCallback"
import { useMyAssignmentQuery, useSaveScore } from "~/hooks/useJudging"
import { useNow } from "~/hooks/useNow"
import NotFound from "~/routes/shared/NotFound"
import { getSaveStatusLabel } from "~/routes/organizer/EventSetup/saveStatus"
import type { SaveState } from "~/routes/organizer/EventSetup/useEventDraft"
import { ASSIGNMENT_NOT_FOUND_MESSAGE, type MyAssignment } from "~/services/judging"
import { Button } from "~/shadcn/ui/button"
import { Skeleton } from "~/shadcn/ui/skeleton"
import { Textarea } from "~/shadcn/ui/textarea"

import { useJudgeId } from "../useJudgeId"
import CriterionScoreField from "./components/CriterionScoreField"
import { getVisibleErrors, parseScoreInputs, pickValidScores, toScoreInputs } from "./scoreForm"
import styles from "./styles.module.css"

const AUTOSAVE_DELAY_MS = 800
const STATUS_TICK_MS = 15_000
const COMMENT_MAX_LENGTH = 1000
const SUBMITTED_AT_FORMAT = "MMM d, h:mm a"
const ASSIGNMENTS_PATH = "/assignments"
const WEIGHTED_TOTAL_EMPTY = "—"
const CLOSED_BANNER = "Judging has closed. Your scores are read-only."

interface ScoreFormProps {
  row: MyAssignment
  judgeId: string
}

interface ScoreFormValues {
  scores: Record<string, string>
  comment: string
  participantFeedback: string
}

/**
 * The scoring form for one assignment; mounted once the assignment has loaded so its
 * initial values come from the stored score and later refetches do not overwrite typing.
 * @param props - The assignment row and signed-in judge.
 * @return The scoring page content.
 */
function ScoreForm({ row, judgeId }: ScoreFormProps) {
  const navigate = useNavigate()
  const now = useNow(STATUS_TICK_MS)
  const { event, submission, assignment, score } = row
  const projectName = submission.projectName || "Untitled project"
  const isClosed = isJudgingClosed(event, now)
  const isSubmitted = score?.status === "submitted"
  const saveScore = useSaveScore(judgeId, event.id)
  const initialValues = useMemo<ScoreFormValues>(
    () => ({
      scores: toScoreInputs(score?.criterionScores ?? {}),
      comment: score?.comment ?? "",
      participantFeedback: score?.participantFeedback ?? "",
    }),
    [score],
  )
  const { values, handleChange, handleValueChange } = useFormFields<ScoreFormValues>(initialValues)
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>("idle")
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(
    score ? new Date(score.updatedAt) : null,
  )

  const numericScores = useMemo(() => parseScoreInputs(values.scores), [values.scores])
  const errors = useMemo(
    () => validateScoreInput(event.criteria, numericScores),
    [event.criteria, numericScores],
  )
  const visibleErrors = getVisibleErrors(errors, hasTriedSubmit)
  const hasErrors = Object.keys(errors).length > 0
  const weightedTotal = hasErrors ? null : getWeightedScore(event.criteria, numericScores)
  const weightedText = weightedTotal === null ? WEIGHTED_TOTAL_EMPTY : `${weightedTotal} / 100`

  const saveDraft = useCallback(
    (draft: ScoreFormValues) => {
      const draftScores = parseScoreInputs(draft.scores)
      const draftErrors = validateScoreInput(event.criteria, draftScores)
      setSaveState("saving")
      saveScore.mutate(
        {
          assignmentId: assignment.id,
          criterionScores: pickValidScores(draftScores, draftErrors),
          comment: draft.comment,
          participantFeedback: draft.participantFeedback,
          status: "draft",
        },
        {
          onSuccess: () => {
            setSaveState("saved")
            setLastSavedAt(new Date())
          },
          onError: () => {
            setSaveState("error")
          },
        },
      )
    },
    [assignment.id, event.criteria, saveScore],
  )
  const autosave = useDebouncedCallback(saveDraft, AUTOSAVE_DELAY_MS)

  const canEdit = !isClosed
  const shouldAutosave = canEdit && !isSubmitted

  useEffect(() => {
    if (isClosed) {
      autosave.cancel()
    }
  }, [isClosed, autosave])

  const handleScoreChange = (criterionId: string, value: string) => {
    const nextScores = { ...values.scores, [criterionId]: value }
    handleValueChange("scores", nextScores)

    if (shouldAutosave) {
      autosave.call({ ...values, scores: nextScores })
    }
  }

  const handleCommentChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const field = event.currentTarget.name
    const text = event.currentTarget.value
    handleChange(event)

    if (shouldAutosave) {
      autosave.call({ ...values, [field]: text })
    }
  }

  const handleSaveDraft = () => {
    autosave.cancel()
    saveDraft(values)
    toast.success("Draft saved")
  }

  const scrollToFirstError = (firstErrorId: string) => {
    const target = document.getElementById(`criterion-${firstErrorId}`)
    target?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const handleSubmit = () => {
    setHasTriedSubmit(true)
    const firstErrorId = event.criteria.find((criterion) => errors[criterion.id])?.id

    if (firstErrorId) {
      scrollToFirstError(firstErrorId)
      return
    }

    autosave.cancel()
    saveScore.mutate(
      {
        assignmentId: assignment.id,
        criterionScores: numericScores,
        comment: values.comment,
        participantFeedback: values.participantFeedback,
        status: "submitted",
      },
      {
        onSuccess: () => {
          toast.success(`Scores submitted for ${projectName}`)
          navigate(ASSIGNMENTS_PATH)
        },
        onError: (error) => {
          toast.error(error.message)
        },
      },
    )
  }

  const track = row.trackName
  const submittedText = submission.submittedAt
    ? formatUtcTimestamp(submission.submittedAt, SUBMITTED_AT_FORMAT)
    : "Not submitted"
  const saveLabel = isSubmitted
    ? "Scores submitted"
    : getSaveStatusLabel(saveState, lastSavedAt, now)
  const submitLabel = isSubmitted ? "Update scores" : "Submit scores"
  const isSaving = saveScore.isPending

  return (
    <div className={styles.page}>
      <Link to={ASSIGNMENTS_PATH} className={styles.back}>
        <ChevronLeft size={16} aria-hidden="true" />
        Back to my assignments
      </Link>
      {isClosed && (
        <div className={styles.banner} role="status">
          <TriangleAlert size={18} aria-hidden="true" />
          {CLOSED_BANNER}
        </div>
      )}
      <div className={styles.layout}>
        <section className={styles.main}>
          <h2 className={styles.project}>{projectName}</h2>
          <p className={styles.by}>
            Submitted by {row.teamName} · {track}
          </p>
          <p className={styles.submitted}>Submitted {submittedText}</p>
          <h3 className={styles.heading}>Project description</h3>
          <p className={styles.description}>
            {submission.description || "No description provided."}
          </p>
          <h3 className={styles.heading}>Project links</h3>
          <ProjectLinks links={submission.links} />
        </section>
        <aside className={styles.side}>
          <section className={styles.scores} aria-labelledby="your-scores-title">
            <h3 id="your-scores-title" className={styles.scoresTitle}>
              Your scores
            </h3>
            {!isClosed && <p className={styles.saveStatus}>{saveLabel}</p>}
            <div className={styles.fields}>
              {event.criteria.map((criterion) => (
                <CriterionScoreField
                  key={criterion.id}
                  criterion={criterion}
                  value={values.scores[criterion.id] ?? ""}
                  error={visibleErrors[criterion.id]}
                  disabled={!canEdit}
                  onChange={handleScoreChange}
                />
              ))}
            </div>
            <hr className={styles.divider} />
            <div className={styles.total}>
              <span>Weighted total</span>
              <strong className={styles.totalValue}>{weightedText}</strong>
            </div>
            <label className={styles.commentLabel} htmlFor="score-comment">
              Comments for organizers (optional)
            </label>
            <Textarea
              id="score-comment"
              name="comment"
              rows={4}
              maxLength={COMMENT_MAX_LENGTH}
              value={values.comment}
              disabled={!canEdit}
              className={styles.comment}
              onChange={handleCommentChange}
            />
            <label className={styles.commentLabel} htmlFor="participant-feedback">
              Feedback for participants (optional)
            </label>
            <p>The organizer can choose to share this feedback when publishing results.</p>
            <Textarea
              id="participant-feedback"
              name="participantFeedback"
              rows={4}
              maxLength={COMMENT_MAX_LENGTH}
              value={values.participantFeedback}
              disabled={!canEdit}
              className={styles.comment}
              onChange={handleCommentChange}
            />
          </section>
          {canEdit && (
            <div className={styles.actions}>
              {!isSubmitted && (
                <Button
                  type="button"
                  variant="outline"
                  className={styles.draftButton}
                  disabled={isSaving}
                  onClick={handleSaveDraft}>
                  Save draft
                </Button>
              )}
              <Button
                type="button"
                className={styles.submitButton}
                disabled={isSaving}
                onClick={handleSubmit}>
                {submitLabel}
              </Button>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export default function ScoreSubmission() {
  const { assignmentId = "" } = useParams()
  const judgeId = useJudgeId()
  const assignmentQuery = useMyAssignmentQuery(assignmentId, judgeId)

  const handleRetry = () => {
    assignmentQuery.refetch()
  }

  if (assignmentQuery.isPending) {
    return <Skeleton className={styles.skeleton} />
  }

  if (assignmentQuery.isError) {
    if (assignmentQuery.error.message === ASSIGNMENT_NOT_FOUND_MESSAGE) {
      return <NotFound />
    }

    return <QueryError message="We couldn't load this assignment." onRetry={handleRetry} />
  }

  return <ScoreForm key={assignmentId} row={assignmentQuery.data} judgeId={judgeId} />
}
