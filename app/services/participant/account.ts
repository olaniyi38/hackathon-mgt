import type { ParticipantProfile } from "~/features/participant/types"
import {
  PROFILE_FIELDS,
  validateParticipantProfile,
} from "~/features/participant/application/validation"
import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"
import { DEMO_PARTICIPANT_CODE } from "./shared"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_CODE_TTL = 10 * 60_000
const EMAIL_RESEND_DELAY = 30_000
const EMAIL_ATTEMPT_LIMIT = 5
const emailChanges = new Map<
  string,
  { email: string; expiresAt: number; resendAt: number; attempts: number }
>()

/**
 * Finds the signed-in participant or stops access to account data.
 * @param state - Current workspace.
 * @return The signed-in account.
 */
export function requireParticipantAccount(state: StoreState) {
  const account = state.participantAccounts.find(
    ({ id }) => id === state.participantSessionAccountId,
  )
  if (!account) {
    throw new Error("Sign in to continue.")
  }
  return account
}

/**
 * Saves the reusable account profile.
 * @param profile - Edited details.
 * @return The updated account.
 */
export function saveParticipantProfile(profile: ParticipantProfile) {
  return simulateRequest(() => {
    const errors = validateParticipantProfile(profile)
    if (Object.keys(errors).length) {
      throw new Error("Complete the highlighted profile fields.")
    }
    const account = requireParticipantAccount(readStore())
    const updatedProfile = { ...profile }
    for (const [field] of PROFILE_FIELDS) {
      updatedProfile[field] = profile[field].trim()
    }
    const updated = { ...account, profile: updatedProfile }
    writeStore((state) => ({
      ...state,
      participantAccounts: state.participantAccounts.map((row) =>
        row.id === account.id ? updated : row,
      ),
    }))
    return updated
  })
}

/**
 * Checks the proposed address against the current participant accounts.
 * @param state - Current workspace.
 * @param email - Proposed normalized address.
 * @return The current account.
 */
function requireNewEmail(state: StoreState, email: string) {
  const account = requireParticipantAccount(state)
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error("Enter a valid email address.")
  }
  if (email === account.email) {
    throw new Error("Enter a different email address.")
  }
  if (state.participantAccounts.some((row) => row.email === email)) {
    throw new Error("That email is already in use.")
  }
  return account
}

/**
 * Starts a demo email change challenge for the signed-in account.
 * @param address - Proposed new email address.
 * @return The normalized address awaiting confirmation.
 */
export function requestParticipantEmailChange(address: string) {
  return simulateRequest(() => {
    const email = address.trim().toLowerCase()
    const account = requireNewEmail(readStore(), email)
    const previous = emailChanges.get(account.id)
    const now = Date.now()
    if (previous?.email === email && now < previous.resendAt) {
      throw new Error("Wait before requesting another code.")
    }
    emailChanges.set(account.id, {
      email,
      expiresAt: now + EMAIL_CODE_TTL,
      resendAt: now + EMAIL_RESEND_DELAY,
      attempts: 0,
    })
    return email
  })
}

/**
 * Confirms the new address while preserving the same account ID and applications.
 * @param email - Address used to start the demo challenge.
 * @param code - Entered verification code.
 * @return The updated account.
 */
export function confirmParticipantEmailChange(email: string, code: string) {
  return simulateRequest(() => {
    const account = requireNewEmail(readStore(), email)
    const challenge = emailChanges.get(account.id)
    if (challenge?.email !== email || challenge.expiresAt <= Date.now()) {
      throw new Error("Request a new code for this address.")
    }
    if (challenge.attempts >= EMAIL_ATTEMPT_LIMIT) {
      throw new Error("Too many attempts. Request a new code.")
    }
    if (code.trim() !== DEMO_PARTICIPANT_CODE) {
      challenge.attempts += 1
      throw new Error("That code is incorrect.")
    }
    const updated = { ...account, email }
    writeStore((state) => ({
      ...state,
      participantAccounts: state.participantAccounts.map((row) =>
        row.id === account.id ? updated : row,
      ),
    }))
    emailChanges.delete(account.id)
    return updated
  })
}
