import { useCallback, useState, type FormEvent } from "react"

import PageHeader from "~/components/PageHeader"
import QueryError from "~/components/QueryError"
import { useCompanyQuery, useUpdateCompany } from "~/hooks/useCompany"
import { useFormFields } from "~/hooks/useFormFields"
import type { Company } from "~/services/mockStore/types"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Skeleton } from "~/shadcn/ui/skeleton"

import ColorField from "../EventSetup/components/ColorField"
import LogoUpload from "../EventSetup/components/LogoUpload"
import SetupCard from "../EventSetup/components/SetupCard"
import styles from "./styles.module.css"
import { COMPANY_ERROR_KEYS, validateCompany, type CompanyFormValues } from "./validation"

const WORKSPACE_URL_PREFIX = "hackathonhub.com/"
const PAGE_TITLE = "Company settings"
const PAGE_SUBTITLE = "Manage your workspace profile and event defaults."
const LOAD_ERROR_MESSAGE = "We couldn't load your company settings."

interface CompanyFormValuesWithLogo extends CompanyFormValues {
  logoDataUrl: string | null
}

interface CompanyFormProps {
  company: Company
}

/**
 * Picks the editable fields from a company record.
 * @param company - Saved company.
 * @return Form values mirroring the company.
 */
function toFormValues(company: Company): CompanyFormValuesWithLogo {
  return {
    name: company.name,
    slug: company.slug,
    supportEmail: company.supportEmail,
    brandColor: company.brandColor,
    logoDataUrl: company.logoDataUrl,
  }
}

/**
 * Tells whether the form differs from the saved company.
 * @param values - Current form values.
 * @param saved - Values of the saved company.
 * @return True when any field differs.
 */
function isDirty(values: CompanyFormValuesWithLogo, saved: CompanyFormValuesWithLogo): boolean {
  return (Object.keys(saved) as (keyof CompanyFormValuesWithLogo)[]).some((key) => {
    return values[key] !== saved[key]
  })
}

function CompanyForm({ company }: CompanyFormProps) {
  const saved = toFormValues(company)
  const { values, handleChange, handleValueChange, reset } = useFormFields(saved)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const updateMutation = useUpdateCompany()
  const dirty = isDirty(values, saved)

  const handleLogoChange = useCallback(
    (dataUrl: string | null) => {
      handleValueChange("logoDataUrl", dataUrl)
    },
    [handleValueChange],
  )

  const handleColorChange = useCallback(
    (color: string) => {
      handleValueChange("brandColor", color)
    },
    [handleValueChange],
  )

  const handleDiscard = useCallback(() => {
    reset()
    setErrors({})
  }, [reset])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validateCompany(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    updateMutation.mutate({
      name: values.name.trim(),
      slug: values.slug.trim(),
      supportEmail: values.supportEmail.trim(),
      brandColor: values.brandColor.trim().toUpperCase(),
      logoDataUrl: values.logoDataUrl,
    })
  }

  const nameError = errors[COMPANY_ERROR_KEYS.name]
  const slugError = errors[COMPANY_ERROR_KEYS.slug]
  const emailError = errors[COMPANY_ERROR_KEYS.supportEmail]
  const colorError = errors[COMPANY_ERROR_KEYS.brandColor]

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <SetupCard title="Workspace profile">
        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="company-name" className={styles.label}>
              Company name <span className={styles.required}>*</span>
            </label>
            <Input
              id="company-name"
              name="name"
              value={values.name}
              onChange={handleChange}
              className={styles.input}
              aria-invalid={Boolean(nameError) || undefined}
              autoComplete="off"
            />
            {nameError && <p className={styles.error}>{nameError}</p>}
          </div>
          <div className={styles.field}>
            <label htmlFor="company-slug" className={styles.label}>
              Workspace URL <span className={styles.required}>*</span>
            </label>
            <div className={slugError ? `${styles.prefixed} ${styles.invalid}` : styles.prefixed}>
              <span className={styles.prefix}>{WORKSPACE_URL_PREFIX}</span>
              <input
                id="company-slug"
                name="slug"
                value={values.slug}
                onChange={handleChange}
                className={styles.prefixedInput}
                aria-invalid={Boolean(slugError) || undefined}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            {slugError && <p className={styles.error}>{slugError}</p>}
          </div>
          <div className={styles.field}>
            <label htmlFor="company-email" className={styles.label}>
              Support email <span className={styles.required}>*</span>
            </label>
            <Input
              id="company-email"
              name="supportEmail"
              type="email"
              value={values.supportEmail}
              onChange={handleChange}
              className={styles.input}
              aria-invalid={Boolean(emailError) || undefined}
              autoComplete="off"
            />
            {emailError && <p className={styles.error}>{emailError}</p>}
          </div>
          <div className={styles.brandRow}>
            <div className={styles.field}>
              <label htmlFor="company-logo" className={styles.label}>
                Company logo
              </label>
              <LogoUpload
                id="company-logo"
                value={values.logoDataUrl}
                onChange={handleLogoChange}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="company-color" className={styles.label}>
                Default brand color
              </label>
              <ColorField
                id="company-color"
                value={values.brandColor}
                onChange={handleColorChange}
                invalid={Boolean(colorError)}
                errorId="company-color-error"
              />
              {colorError && (
                <p id="company-color-error" className={styles.error}>
                  {colorError}
                </p>
              )}
            </div>
          </div>
        </div>
      </SetupCard>
      <div className={styles.footer}>
        <Button
          type="button"
          variant="outline"
          className={styles.discard}
          onClick={handleDiscard}
          disabled={!dirty || updateMutation.isPending}>
          Discard changes
        </Button>
        <Button type="submit" className={styles.save} disabled={!dirty || updateMutation.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  )
}

export default function CompanySettings() {
  const companyQuery = useCompanyQuery()
  const handleRetry = useCallback(() => {
    companyQuery.refetch()
  }, [companyQuery])

  let content = <Skeleton className={styles.skeleton} />

  if (companyQuery.isError) {
    content = <QueryError message={LOAD_ERROR_MESSAGE} onRetry={handleRetry} />
  } else if (companyQuery.data) {
    content = <CompanyForm key={companyQuery.dataUpdatedAt} company={companyQuery.data} />
  }

  return (
    <div className={styles.page}>
      <PageHeader title={PAGE_TITLE} subtitle={PAGE_SUBTITLE} />
      {content}
    </div>
  )
}
