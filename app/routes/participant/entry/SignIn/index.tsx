import { useCallback, useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { useQueryClient } from "@tanstack/react-query"
import {
  DEMO_PARTICIPANT_CODE,
  requestSignInCode,
  resolveJoinCode,
  verifySignInCode,
} from "~/services/participant/shared"
import { useFormFields } from "~/hooks/useFormFields"
import { participantKeys, participantPaths } from "~/features/participant/routes"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "~/shadcn/ui/input-otp"
import styles from "../styles.module.css"

export default function ParticipantSignIn() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const client = useQueryClient()
  const { values, handleChange, handleValueChange } = useFormFields({ email: "", code: "" })
  const [requestedEmail, setRequestedEmail] = useState("")
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const inviteId = params.get("invite")?.trim() ?? ""
  const invitePath = inviteId ? participantPaths.invite(inviteId) : ""
  const joinCode = (params.get("code") ?? "").trim().toUpperCase()
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const handleRequest = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault()
      const email = values.email.trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Enter a valid email address.")
        return
      }
      setBusy(true)
      setError("")
      requestSignInCode(email)
        .then((result) => {
          setRequestedEmail(result.email)
          setResendAt(result.resendAt)
          setNow(Date.now())
        })
        .catch((reason: unknown) =>
          setError(reason instanceof Error ? reason.message : "Could not send a code."),
        )
        .finally(() => setBusy(false))
    },
    [values.email],
  )
  const handleVerify = useCallback(
    (event: FormEvent) => {
      event.preventDefault()
      if (!/^\d{6}$/.test(values.code)) {
        setError("Enter the six-digit code.")
        return
      }
      setBusy(true)
      setError("")
      verifySignInCode(requestedEmail, values.code)
        .then((account) => {
          client.setQueryData(participantKeys.session, account)
          client.invalidateQueries({ queryKey: participantKeys.all })
          if (invitePath) {
            navigate(invitePath, { replace: true })
            return
          }
          if (!joinCode) {
            navigate("/participant/hackathons")
            return
          }
          return resolveJoinCode(joinCode).then((result) => {
            if (result.kind !== "open" && result.kind !== "closed") {
              navigate(`/join?code=${encodeURIComponent(joinCode)}`)
              return
            }
            if (result.kind === "closed" && !result.applicationStatus) {
              navigate(`/join?code=${encodeURIComponent(joinCode)}`)
              return
            }
            if (result.applicationStatus && result.applicationStatus !== "draft") {
              navigate(`/participant/events/${result.event.id}`)
              return
            }
            navigate(
              `/participant/events/${result.event.id}/apply?code=${encodeURIComponent(joinCode)}`,
            )
          })
        })
        .catch((reason: unknown) =>
          setError(reason instanceof Error ? reason.message : "Could not verify your code."),
        )
        .finally(() => setBusy(false))
    },
    [values.code, requestedEmail, client, invitePath, joinCode, navigate],
  )
  const seconds = Math.max(0, Math.ceil((resendAt - now) / 1000))
  return (
    <main className={styles.page}>
      <Link
        className={styles.back}
        to={
          invitePath || (joinCode ? `/join?code=${encodeURIComponent(joinCode)}` : "/participant")
        }>
        ← Back
      </Link>
      {!requestedEmail ? (
        <form className={`${styles.card} ${styles.form}`} onSubmit={handleRequest}>
          <h1>Sign in or create your account</h1>
          <p className={styles.muted}>One account for every hackathon you join.</p>
          <label className={styles.field}>
            Email address
            <input
              className={styles.input}
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </label>
          <p className={styles.muted}>No password needed. We&apos;ll email you a code.</p>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button className={`${styles.button} ${styles.full}`} disabled={busy}>
            Send code
          </button>
          <p className={styles.muted}>
            Demo only: no email is sent. Use {DEMO_PARTICIPANT_CODE} on the next screen.
          </p>
        </form>
      ) : (
        <form className={`${styles.card} ${styles.form}`} onSubmit={handleVerify}>
          <h1>Check your email</h1>
          <p className={styles.muted}>
            Enter the code sent to {requestedEmail}. It expires after 10 minutes.
          </p>
          <button className={styles.back} type="button" onClick={() => setRequestedEmail("")}>
            Change email
          </button>
          <div className={styles.field}>
            <label htmlFor="participant-otp">Verification code</label>
            <InputOTP
              id="participant-otp"
              maxLength={6}
              value={values.code}
              onChange={(value) => handleValueChange("code", value)}
              inputMode="numeric"
              autoComplete="one-time-code">
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot key={index} index={index} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button className={`${styles.button} ${styles.full}`} disabled={busy}>
            Verify &amp; continue
          </button>
          <button
            className={`${styles.secondary} ${styles.full}`}
            type="button"
            disabled={busy || seconds > 0}
            onClick={() => handleRequest()}>
            {seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
          </button>
        </form>
      )}
    </main>
  )
}
