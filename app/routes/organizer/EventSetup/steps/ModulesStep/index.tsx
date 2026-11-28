import { Info } from "lucide-react"
import { useCallback, useState } from "react"

import StatusPill from "~/components/StatusPill"
import { ERROR_KEYS, validateModules } from "~/features/events/setupValidation"
import { Input } from "~/shadcn/ui/input"
import { Switch } from "~/shadcn/ui/switch"
import { Textarea } from "~/shadcn/ui/textarea"

import FormField, { getErrorId } from "../../components/FormField"
import type { StepProps } from "../../types"
import styles from "./styles.module.css"

const ICON_SIZE = 20
const DOC_URL_ID = "doc-url"
const CREDENTIALS_ID = "credential-instructions"
const IDENTITY_SWITCH_ID = "identity-verification"
const DOCS_SWITCH_ID = "developer-docs"
const CREDENTIALS_ROWS = 4

interface ModuleCardProps {
  switchId: string
  title: string
  description: string
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  children?: React.ReactNode
}

function ModuleCard({
  switchId,
  title,
  description,
  enabled,
  onEnabledChange,
  children,
}: ModuleCardProps) {
  const cardClassName = enabled ? `${styles.card} ${styles.cardOn}` : styles.card
  const titleClassName = enabled ? `${styles.title} ${styles.titleOn}` : styles.title
  const pillTone = enabled ? "info" : "neutral"

  return (
    <section className={cardClassName}>
      <div className={styles.cardTop}>
        <div className={styles.cardText}>
          <div className={styles.titleRow}>
            <StatusPill tone={pillTone}>Optional</StatusPill>
            <h2 className={titleClassName}>
              <label htmlFor={switchId}>{title}</label>
            </h2>
          </div>
          <p className={styles.description}>{description}</p>
        </div>
        <Switch
          id={switchId}
          checked={enabled}
          onCheckedChange={onEnabledChange}
          className={styles.switch}
        />
      </div>
      {enabled && children}
    </section>
  )
}

export default function ModulesStep({ event, onChange, showAllErrors }: StepProps) {
  const [docUrlTouched, setDocUrlTouched] = useState(false)
  const errors = validateModules(event)
  const docUrlError = showAllErrors || docUrlTouched ? errors[ERROR_KEYS.docUrl] : undefined
  const { developerDocs } = event

  const handleIdentityChange = useCallback(
    (identityVerification: boolean) => {
      onChange({ identityVerification })
    },
    [onChange],
  )

  const handleDocsEnabledChange = useCallback(
    (enabled: boolean) => {
      if (!enabled) {
        setDocUrlTouched(false)
      }
      onChange({ developerDocs: { ...developerDocs, enabled } })
    },
    [developerDocs, onChange],
  )

  const handleDocUrlChange = useCallback(
    (changeEvent: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ developerDocs: { ...developerDocs, docUrl: changeEvent.target.value } })
    },
    [developerDocs, onChange],
  )

  const handleDocUrlBlur = useCallback(() => {
    setDocUrlTouched(true)
  }, [])

  const handleCredentialsChange = useCallback(
    (changeEvent: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange({
        developerDocs: { ...developerDocs, credentialInstructions: changeEvent.target.value },
      })
    },
    [developerDocs, onChange],
  )

  return (
    <div className={styles.stack}>
      <div className={styles.banner} role="note">
        <Info size={ICON_SIZE} className={styles.bannerIcon} aria-hidden="true" />
        <div>
          <p className={styles.bannerTitle}>Keep setup simple</p>
          <p className={styles.bannerText}>
            These modules are optional. Only turn them on when they are essential to your challenge.
          </p>
        </div>
      </div>
      <ModuleCard
        switchId={IDENTITY_SWITCH_ID}
        title="Identity verification"
        description="Ask participants to verify their identity before joining."
        enabled={event.identityVerification}
        onEnabledChange={handleIdentityChange}
      />
      <ModuleCard
        switchId={DOCS_SWITCH_ID}
        title="Developer documentation and API access"
        description="Give participants the technical resources needed for the challenge."
        enabled={developerDocs.enabled}
        onEnabledChange={handleDocsEnabledChange}>
        <div className={styles.fields}>
          <FormField id={DOC_URL_ID} label="Documentation link" error={docUrlError}>
            <Input
              id={DOC_URL_ID}
              name="docUrl"
              type="url"
              value={developerDocs.docUrl}
              onChange={handleDocUrlChange}
              onBlur={handleDocUrlBlur}
              placeholder="https://docs.example.com"
              className={styles.input}
              aria-invalid={docUrlError ? true : undefined}
              aria-describedby={docUrlError ? getErrorId(DOC_URL_ID) : undefined}
              autoComplete="off"
            />
          </FormField>
          <FormField id={CREDENTIALS_ID} label="API credential instructions">
            <Textarea
              id={CREDENTIALS_ID}
              name="credentialInstructions"
              value={developerDocs.credentialInstructions}
              onChange={handleCredentialsChange}
              rows={CREDENTIALS_ROWS}
              className={styles.textarea}
            />
          </FormField>
        </div>
      </ModuleCard>
    </div>
  )
}
