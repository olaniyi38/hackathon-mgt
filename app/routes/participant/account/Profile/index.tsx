import { useCallback, useState, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link } from "react-router"
import StatusPill from "~/components/StatusPill"
import {
  PROFILE_FIELDS,
  validateParticipantProfile,
} from "~/features/participant/application/validation"
import { participantKeys, participantPaths } from "~/features/participant/routes"
import type { ParticipantAccount } from "~/features/participant/types"
import { useFormFields } from "~/hooks/useFormFields"
import { saveParticipantProfile } from "~/services/participant/account"
import { getParticipantSession } from "~/services/participant/shared"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import styles from "../../workspace/styles.module.css"
import ChangeEmail from "./ChangeEmail"

function ProfileForm({ account }: { account: ParticipantAccount }) {
  const client = useQueryClient()
  const { values, handleChange } = useFormFields(account.profile)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState("")
  const save = useMutation({
    mutationFn: saveParticipantProfile,
    onSuccess: (saved) => {
      client.setQueryData(participantKeys.session, saved)
      client.invalidateQueries({ queryKey: participantKeys.all })
      setNotice("Profile saved.")
    },
    onError: (error) => setNotice(error.message),
  })
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const next = validateParticipantProfile(values)
      setErrors(next)
      setNotice("")
      if (!Object.keys(next).length) {
        save.mutate(values)
      }
    },
    [save, values],
  )

  return (
    <form className={styles.card} onSubmit={handleSubmit} noValidate>
      <div className={styles.row}>
        <h2>Reusable details</h2>
        <StatusPill tone={account.identityVerifiedAt ? "success" : "neutral"}>
          {account.identityVerifiedAt ? "Identity verified" : "Identity not verified"}
        </StatusPill>
      </div>
      <p className={styles.muted}>
        These details prefill new applications. Submitted applications keep the details you
        originally sent.
      </p>
      <div className={styles.grid}>
        {PROFILE_FIELDS.map(([field, label]) => {
          const type =
            field === "dateOfBirth"
              ? "date"
              : field === "experience"
                ? "number"
                : field === "phone"
                  ? "tel"
                  : "text"
          const error = errors[field]
          return (
            <label className={styles.field} key={field}>
              {label}
              <Input
                type={type}
                name={field}
                value={values[field]}
                onChange={handleChange}
                aria-invalid={Boolean(error)}
              />
              {error && <span className={styles.error}>{error}</span>}
            </label>
          )
        })}
      </div>
      <div className={styles.actions}>
        <Button className={styles.primary} type="submit" disabled={save.isPending}>
          Save profile
        </Button>
        {notice && <p role="status">{notice}</p>}
      </div>
    </form>
  )
}

export default function ParticipantProfilePage() {
  const { data: account } = useQuery({
    queryKey: participantKeys.session,
    queryFn: getParticipantSession,
  })
  if (!account) return null
  return (
    <main className={styles.page}>
      <Link className={styles.back} to={participantPaths.switcher}>
        ← All hackathons
      </Link>
      <h1>Your profile</h1>
      <ProfileForm key={account.id} account={account} />
      <ChangeEmail email={account.email} />
    </main>
  )
}
