import type { FieldErrors } from "~/features/events/setupValidation"
import { isHexColor } from "~/util/branding"

export const COMPANY_NAME_MAX_LENGTH = 60
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const COMPANY_ERROR_KEYS = {
  name: "name",
  slug: "slug",
  supportEmail: "supportEmail",
  brandColor: "brandColor",
} as const

export interface CompanyFormValues {
  name: string
  slug: string
  supportEmail: string
  brandColor: string
}

/**
 * Validates the company settings form.
 * @param values - Current form values.
 * @return Field key to message; empty when valid.
 */
export function validateCompany(values: CompanyFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const name = values.name.trim()

  if (!name) {
    errors[COMPANY_ERROR_KEYS.name] = "Enter a company name."
  } else if (name.length > COMPANY_NAME_MAX_LENGTH) {
    errors[COMPANY_ERROR_KEYS.name] =
      `Company name must be ${COMPANY_NAME_MAX_LENGTH} characters or fewer.`
  }

  const slug = values.slug.trim()

  if (!slug) {
    errors[COMPANY_ERROR_KEYS.slug] = "Enter a workspace URL."
  } else if (!SLUG_PATTERN.test(slug)) {
    errors[COMPANY_ERROR_KEYS.slug] = "Use lowercase letters, numbers and hyphens."
  }

  const email = values.supportEmail.trim()

  if (!email) {
    errors[COMPANY_ERROR_KEYS.supportEmail] = "Enter a support email."
  } else if (!EMAIL_PATTERN.test(email)) {
    errors[COMPANY_ERROR_KEYS.supportEmail] = "Enter a valid email address."
  }

  if (!isHexColor(values.brandColor.trim())) {
    errors[COMPANY_ERROR_KEYS.brandColor] = "Enter a colour like #1A4CDB."
  }

  return errors
}
