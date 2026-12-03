import { useCallback, useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { participantKeys } from "~/features/participant/routes"
import { useFormFields } from "~/hooks/useFormFields"
import {
  confirmParticipantEmailChange,
  requestParticipantEmailChange,
} from "~/services/participant/account"
import { DEMO_PARTICIPANT_CODE } from "~/services/participant/shared"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import styles from "../../workspace/styles.module.css"

export default function ChangeEmail({ email }: { email: string }) {
  const queryClient = useQueryClient()
  const { values, handleChange, handleValueChange } = useFormFields({ address: "", code: "" })
  const [pendingEmail, setPendingEmail] = useState("")
  const [message, setMessage] = useState("")
  const request = useMutation({
    mutationFn: requestParticipantEmailChange,
    onSuccess: (address) => setPendingEmail(address),
    onError: (error) => setMessage(error.message),
  })
  const confirm = useMutation({
    mutationFn: () => confirmParticipantEmailChange(pendingEmail, values.code),
    onSuccess: (account) => {
      queryClient.setQueryData(participantKeys.session, account)
      queryClient.invalidateQueries({ queryKey: participantKeys.all })
      setPendingEmail("")
      setMessage("Email address updated.")
      handleValueChange("address", "")
      handleValueChange("code", "")
    },
    onError: (error) => setMessage(error.message),
  })
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      setMessage("")
      if (pendingEmail) {
        if (!/^\d{6}$/.test(values.code.trim())) {
          setMessage("Enter the six-digit code.")
          return
        }
        confirm.mutate()
      } else {
        if (!values.address.trim()) {
          setMessage("Enter your new email address.")
          return
        }
        request.mutate(values.address)
      }
    },
    [confirm, pendingEmail, request, values],
  )
  const handleRestart = useCallback(() => {
    setPendingEmail("")
    setMessage("")
    handleValueChange("code", "")
  }, [handleValueChange])

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      <h2>Email address</h2>
      <p className={styles.muted}>Current email: {email}</p>
      {pendingEmail ? (
        <>
          <p>
            Confirm {pendingEmail} with demo code <strong>{DEMO_PARTICIPANT_CODE}</strong>. No email
            is sent.
          </p>
          <label className={styles.field}>
            Verification code
            <Input
              name="code"
              value={values.code}
              onChange={handleChange}
              inputMode="numeric"
              maxLength={6}
            />
          </label>
        </>
      ) : (
        <label className={styles.field}>
          New email address
          <Input name="address" type="email" value={values.address} onChange={handleChange} />
        </label>
      )}
      <div className={styles.actions}>
        <Button type="submit" disabled={request.isPending || confirm.isPending}>
          {pendingEmail ? "Confirm email" : "Send demo code"}
        </Button>
        {pendingEmail && (
          <Button type="button" variant="outline" onClick={handleRestart}>
            Start again
          </Button>
        )}
      </div>
      {message && <p role="status">{message}</p>}
    </form>
  )
}
