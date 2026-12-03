import { useCallback, useState, type FormEvent } from "react"
import toast from "react-hot-toast"
import { ERROR_KEYS, validateModules } from "~/features/events/setupValidation"
import type { HackathonEvent } from "~/features/events/types"
import { useFormFields } from "~/hooks/useFormFields"
import { useUpdatePublishedEvent } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Switch } from "~/shadcn/ui/switch"
import { Textarea } from "~/shadcn/ui/textarea"
import WorkspaceCard from "../../../components/WorkspaceCard"
import styles from "./styles.module.css"

export default function DeveloperResourcesCard({ event }: { event: HackathonEvent }) {
  const { values, handleChange, handleValueChange } = useFormFields(event.developerDocs)
  const [error, setError] = useState("")
  const update = useUpdatePublishedEvent()
  const handleToggle = useCallback(
    (enabled: boolean) => {
      handleValueChange("enabled", enabled)
    },
    [handleValueChange],
  )
  const handleSubmit = useCallback(
    (submit: FormEvent<HTMLFormElement>) => {
      submit.preventDefault()
      const developerDocs = {
        ...values,
        docUrl: values.docUrl.trim(),
        credentialInstructions: values.credentialInstructions.trim(),
      }
      const errors = validateModules({ ...event, developerDocs })
      setError(errors[ERROR_KEYS.docUrl] ?? "")
      if (Object.keys(errors).length) {
        return
      }
      update.mutate(
        { id: event.id, patch: { developerDocs } },
        {
          onSuccess: () => toast.success("Developer resources saved"),
          onError: (reason) => setError(reason.message),
        },
      )
    },
    [event, update, values],
  )
  return (
    <WorkspaceCard
      title="Developer resources"
      description="Share documentation and API access instructions with approved participants.">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.switch}>
          <Switch checked={values.enabled} onCheckedChange={handleToggle} />
          Enable developer resources
        </label>
        {values.enabled && (
          <>
            <label className={styles.field}>
              Documentation link
              <Input
                name="docUrl"
                type="url"
                value={values.docUrl}
                onChange={handleChange}
                aria-invalid={Boolean(error)}
              />
            </label>
            <label className={styles.field}>
              API access instructions
              <Textarea
                name="credentialInstructions"
                value={values.credentialInstructions}
                onChange={handleChange}
              />
            </label>
          </>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <Button type="submit" disabled={update.isPending}>
          Save developer resources
        </Button>
      </form>
    </WorkspaceCard>
  )
}
