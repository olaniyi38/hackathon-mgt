import { useCallback, useState, type FormEvent } from "react"
import toast from "react-hot-toast"

import { ROLE_LABELS, type Member, type MemberRole } from "~/features/people/types"
import { useCompanyQuery } from "~/hooks/useCompany"
import { useFormFields } from "~/hooks/useFormFields"
import { useInviteMember } from "~/hooks/usePeople"
import { Button } from "~/shadcn/ui/button"
import { Dialog, DialogContent, DialogTitle } from "~/shadcn/ui/dialog"
import { Input } from "~/shadcn/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"

import styles from "./styles.module.css"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_REQUIRED_MESSAGE = "Enter an email address."
const EMAIL_INVALID_MESSAGE = "Enter a valid email address."
const DEFAULT_ROLE: MemberRole = "organizer"
const EMAIL_ERROR_ID = "invite-email-error"

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as MemberRole[]).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}))

interface InviteFormValues {
  email: string
  role: MemberRole
}

interface InviteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  lockedRole?: MemberRole
  onInvited?: (member: Member) => void
}

/**
 * Checks the invite email.
 * @param email - Raw email input.
 * @return An error message, or an empty string when valid.
 */
function validateEmail(email: string): string {
  const trimmed = email.trim()

  if (!trimmed) {
    return EMAIL_REQUIRED_MESSAGE
  }

  return EMAIL_PATTERN.test(trimmed) ? "" : EMAIL_INVALID_MESSAGE
}

export default function InviteDialog({
  open,
  onOpenChange,
  lockedRole,
  onInvited,
}: InviteDialogProps) {
  const initialValues: InviteFormValues = { email: "", role: lockedRole ?? DEFAULT_ROLE }
  const { values, handleChange, handleValueChange, reset } = useFormFields(initialValues)
  const [emailError, setEmailError] = useState("")
  const companyQuery = useCompanyQuery()
  const inviteMutation = useInviteMember()
  const companyName = companyQuery.data?.name ?? "your"
  const effectiveRole = lockedRole ?? values.role
  const isEmailInvalid = Boolean(emailError)

  const handleClose = useCallback(
    (nextOpen: boolean) => {
      onOpenChange(nextOpen)

      if (!nextOpen) {
        reset()
        setEmailError("")
      }
    },
    [onOpenChange, reset],
  )

  const handleCancel = () => {
    handleClose(false)
  }

  const handleRoleChange = (role: MemberRole | null) => {
    if (role) {
      handleValueChange("role", role)
    }
  }

  const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleChange(event)
    setEmailError("")
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationMessage = validateEmail(values.email)

    if (validationMessage) {
      setEmailError(validationMessage)
      return
    }

    const email = values.email.trim()

    inviteMutation
      .mutateAsync({ email, role: effectiveRole })
      .then((member) => {
        toast.success(`Invitation sent to ${member.email}`)
        onInvited?.(member)
        handleClose(false)
      })
      .catch((error: Error) => {
        setEmailError(error.message)
      })
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={styles.content} showCloseButton>
        <div className={styles.header}>
          <DialogTitle className={styles.title}>Invite a person</DialogTitle>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.body}>
            <p className={styles.intro}>
              They'll receive an email invitation to join the {companyName} workspace.
            </p>
            <div className={styles.field}>
              <label htmlFor="invite-email" className={styles.label}>
                Email address <span className={styles.required}>*</span>
              </label>
              <Input
                id="invite-email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleEmailChange}
                placeholder="name@company.com"
                className={styles.input}
                aria-invalid={isEmailInvalid || undefined}
                aria-describedby={isEmailInvalid ? EMAIL_ERROR_ID : undefined}
                autoComplete="off"
              />
              {isEmailInvalid && (
                <p id={EMAIL_ERROR_ID} className={styles.error}>
                  {emailError}
                </p>
              )}
            </div>
            <div className={styles.field}>
              <label htmlFor="invite-role" className={styles.label}>
                Role <span className={styles.required}>*</span>
              </label>
              <Select
                items={ROLE_OPTIONS}
                value={effectiveRole}
                onValueChange={handleRoleChange}
                disabled={Boolean(lockedRole)}>
                <SelectTrigger id="invite-role" className={styles.select}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className={styles.footer}>
            <Button
              type="button"
              variant="outline"
              className={styles.cancel}
              onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" className={styles.submit} disabled={inviteMutation.isPending}>
              Send invitation
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
