import { useCallback, useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate } from "react-router"
import { useFormFields } from "~/hooks/useFormFields"
import { PROFILE_FIELDS, validateApplication } from "~/features/participant/application/validation"
import { participantKeys } from "~/features/participant/routes"
import type { ParticipantDraft, ParticipantProfile } from "~/features/participant/types"
import {
  loadParticipantApplication,
  saveParticipantDraft,
  submitParticipantApplication,
  verifyParticipantIdentity,
} from "~/services/participant/application"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Textarea } from "~/shadcn/ui/textarea"
import styles from "./styles.module.css"

type View = Awaited<ReturnType<typeof loadParticipantApplication>>

export default function ApplicationForm({
  view,
  code,
  inviteId,
}: {
  view: View
  code: string
  inviteId: string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const initialDraft: ParticipantDraft = view.draft ?? {
    accountId: view.account.id,
    eventId: view.event.id,
    profile: view.account.profile,
    answers: {},
    eligibility: {},
  }
  const { values: profile, handleChange } = useFormFields<ParticipantProfile>(initialDraft.profile)
  const [answers, setAnswers] = useState(initialDraft.answers)
  const [eligibility, setEligibility] = useState(initialDraft.eligibility)
  const [verified, setVerified] = useState(Boolean(view.account.identityVerifiedAt))
  const [identityNumber, setIdentityNumber] = useState("")
  const [document, setDocument] = useState<File | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState("")
  const [reviewing, setReviewing] = useState(false)
  const draft: ParticipantDraft = { ...initialDraft, profile, answers, eligibility }
  const refresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: participantKeys.all })
    queryClient.invalidateQueries({ queryKey: ["applications"] })
    queryClient.invalidateQueries({ queryKey: ["dashboard"] })
  }, [queryClient])
  const save = useMutation({
    mutationFn: () => saveParticipantDraft(draft, code, inviteId),
    onSuccess: () => {
      setMessage("Draft saved.")
      refresh()
    },
    onError: (error) => setMessage(error.message),
  })
  const verify = useMutation({
    mutationFn: verifyParticipantIdentity,
    onSuccess: () => {
      setVerified(true)
      setMessage("Identity verified.")
      refresh()
    },
    onError: (error) => setMessage(error.message),
  })
  const submit = useMutation({
    mutationFn: () => submitParticipantApplication(draft, code, inviteId),
    onSuccess: () => {
      refresh()
      navigate(`/participant/events/${view.event.id}`)
    },
    onError: (error) => setMessage(error.message),
  })
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateApplication(draft, view.event, verified)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setMessage("Complete the highlighted fields before submitting.")
      return
    }
    setMessage("")
    if (!reviewing) {
      setReviewing(true)
      return
    }
    submit.mutate()
  }
  const handleVerify = () => {
    if (!identityNumber.trim() || !document) {
      setErrors((previous) => ({
        ...previous,
        identity: "Enter an identity number and select a document.",
      }))
      return
    }
    setErrors((previous) => ({ ...previous, identity: "" }))
    verify.mutate()
  }
  if (reviewing) {
    const enabledRules = view.event.eligibility.filter((rule) => rule.enabled)
    return (
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.heading}>
          <Link to="/participant/hackathons">← All hackathons</Link>
          <p>Application</p>
          <h1>Review your application</h1>
          <p>Check your details before applying to {view.event.name}.</p>
        </div>
        <section className={styles.card}>
          <h2>Your profile</h2>
          <div className={styles.grid}>
            {PROFILE_FIELDS.map(([name, label]) => (
              <div className={styles.field} key={name}>
                <strong>{label}</strong>
                <p>{profile[name]}</p>
              </div>
            ))}
          </div>
        </section>
        {view.event.identityVerification && (
          <section className={styles.card}>
            <h2>Identity verification</h2>
            <p>{verified ? "Verified" : "Not verified"}</p>
          </section>
        )}
        {view.event.questions.length > 0 && (
          <section className={styles.card}>
            <h2>Event questions</h2>
            {view.event.questions.map((question) => (
              <div className={styles.field} key={question.id}>
                <strong>{question.text}</strong>
                <p>{answers[question.id]?.trim() || "—"}</p>
              </div>
            ))}
          </section>
        )}
        {enabledRules.length > 0 && (
          <section className={styles.card}>
            <h2>Eligibility</h2>
            {enabledRules.map((rule) => (
              <p key={rule.id}>✓ {rule.label}</p>
            ))}
          </section>
        )}
        {message && (
          <p role="status" className={styles.notice}>
            {message}
          </p>
        )}
        <div className={styles.actions}>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setReviewing(false)
              setMessage("")
            }}
            disabled={submit.isPending}>
            Edit details
          </Button>
          <Button className={styles.primary} type="submit" disabled={submit.isPending}>
            Submit application
          </Button>
        </div>
      </form>
    )
  }
  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.heading}>
        <Link to="/participant/hackathons">← All hackathons</Link>
        <p>Application</p>
        <h1>Apply to {view.event.name}</h1>
        <p>
          Complete your profile and answer the event questions. Your profile can be reused for
          future applications.
        </p>
      </div>
      <section className={styles.card}>
        <h2>Your profile</h2>
        <p>These details are saved to your account.</p>
        <div className={styles.grid}>
          {PROFILE_FIELDS.map(([name, label]) => (
            <div className={styles.field} key={name}>
              <label htmlFor={name}>
                {label} <span>*</span>
              </label>
              <Input
                id={name}
                name={name}
                type={name === "dateOfBirth" ? "date" : name === "experience" ? "number" : "text"}
                min={name === "experience" ? 0 : undefined}
                value={profile[name]}
                onChange={handleChange}
                aria-invalid={Boolean(errors[name]) || undefined}
              />
              {errors[name] && <small className={styles.error}>{errors[name]}</small>}
            </div>
          ))}
        </div>
      </section>
      {view.event.identityVerification && (
        <section className={styles.card}>
          <h2>Identity verification</h2>
          {verified ? (
            <p>Identity verified for your account.</p>
          ) : (
            <>
              <p>
                A verified account can reuse its verification for future hackathons. This demo uses
                sample details. Enter a test ID and choose a sample document.
              </p>
              <div className={styles.grid}>
                <div className={styles.field}>
                  <label htmlFor="identity-number">NIN or LAG ID</label>
                  <Input
                    id="identity-number"
                    value={identityNumber}
                    onChange={(event) => setIdentityNumber(event.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="identity-document">Supporting document</label>
                  <Input
                    id="identity-document"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(event) => setDocument(event.target.files?.[0] ?? null)}
                  />
                </div>
              </div>
              {errors.identity && <p className={styles.error}>{errors.identity}</p>}
              <Button
                type="button"
                variant="outline"
                onClick={handleVerify}
                disabled={verify.isPending}>
                Verify identity
              </Button>
            </>
          )}
        </section>
      )}
      {view.event.questions.length > 0 && (
        <section className={styles.card}>
          <h2>Event questions</h2>
          {view.event.questions.map((question) => (
            <div className={styles.field} key={question.id}>
              <label htmlFor={question.id}>
                {question.text}
                {question.required && " *"}
              </label>
              <Textarea
                id={question.id}
                value={answers[question.id] ?? ""}
                onChange={(event) =>
                  setAnswers((previous) => ({ ...previous, [question.id]: event.target.value }))
                }
                aria-invalid={Boolean(errors[question.id]) || undefined}
              />
              {errors[question.id] && <small className={styles.error}>{errors[question.id]}</small>}
            </div>
          ))}
        </section>
      )}
      {view.event.eligibility.some((rule) => rule.enabled) && (
        <section className={styles.card}>
          <h2>Eligibility</h2>
          {view.event.eligibility
            .filter((rule) => rule.enabled)
            .map((rule) => (
              <div className={styles.field} key={rule.id}>
                <label className={styles.check}>
                  <input
                    type="checkbox"
                    checked={Boolean(eligibility[rule.id])}
                    onChange={(event) =>
                      setEligibility((previous) => ({
                        ...previous,
                        [rule.id]: event.target.checked,
                      }))
                    }
                  />
                  {rule.label}
                </label>
                {errors[rule.id] && <small className={styles.error}>{errors[rule.id]}</small>}
              </div>
            ))}
        </section>
      )}
      {message && (
        <p role="status" className={styles.notice}>
          {message}
        </p>
      )}
      <div className={styles.actions}>
        <Button
          type="button"
          variant="outline"
          onClick={() => save.mutate()}
          disabled={save.isPending || submit.isPending}>
          Save draft
        </Button>
        <Button
          className={styles.primary}
          type="submit"
          disabled={save.isPending || submit.isPending}>
          Review application
        </Button>
      </div>
    </form>
  )
}
