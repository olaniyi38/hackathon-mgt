import {
  getParticipantEventPhase,
  isParticipantApplicationOpen,
} from "~/features/participant/eventTiming"
import type {
  JoinResolution,
  ParticipantAccount,
  ParticipantApplicationStatus,
  ParticipantApplicationSummary,
  ParticipantChallenge,
  ParticipantProfile,
} from "~/features/participant/types"

import { readStore, simulateRequest, writeStore } from "../mockStore/store"
import type { StoreState } from "../mockStore/types"
import { hasAcceptedParticipantInvite } from "./inviteAccess"

export const DEMO_PARTICIPANT_CODE = "123456"
const CHALLENGE_TTL_MS = 10 * 60_000
const RESEND_DELAY_MS = 30_000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CHALLENGE_LIMIT = 5
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const CODE_LENGTH = 8

const EMPTY_PROFILE: ParticipantProfile = {
  firstName: "",
  lastName: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  occupation: "",
  fieldOfStudy: "",
  degree: "",
  experience: "",
  preferredLanguage: "",
}

const challenges = new Map<string, ParticipantChallenge & { attempts: number }>()

/**
 * Reads the separate participant account from the local workspace.
 * @return The current participant account or null.
 */
export function getParticipantSession(): Promise<ParticipantAccount | null> {
  return simulateRequest(() => getParticipantSessionFromStore(readStore()))
}

/**
 * Finds the active account in local demo state.
 * @param state - Latest workspace snapshot.
 * @return The active account, or null if signed out.
 */
export function getParticipantSessionFromStore(state: StoreState): ParticipantAccount | null {
  return (
    state.participantAccounts.find(({ id }) => id === state.participantSessionAccountId) ?? null
  )
}

/**
 * Reads the event name for an event workspace the participant can access.
 * @param eventId - Event identifier.
 * @param code - The current event access code, if present.
 * @param inviteId - Accepted invitation granting access, if present.
 * @return Event name, or null outside an accessible published event.
 */
export function loadParticipantEventName(
  eventId: string,
  code = "",
  inviteId = "",
): Promise<string | null> {
  return simulateRequest(() => {
    const state = readStore()
    const event = state.events.find(({ id, publishedAt }) => id === eventId && publishedAt)
    const account = getParticipantSessionFromStore(state)
    if (!event || !account) {
      return null
    }
    const status = getCurrentStatus(state, eventId)
    const hasCode = Boolean(
      code && state.participantJoinCodes[eventId] === code.trim().toUpperCase(),
    )
    const hasInvite = hasAcceptedParticipantInvite(state, account, eventId, inviteId)
    return status || hasCode || hasInvite ? event.name : null
  })
}

/**
 * Starts or renews a mock sign-in challenge for a normalized email.
 * @param email - The participant's email.
 * @return The email and expiry times for the verification screen.
 */
export function requestSignInCode(email: string): Promise<ParticipantChallenge> {
  return simulateRequest(() => {
    const normalized = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(normalized)) {
      throw new Error("Enter a valid email address.")
    }
    const now = Date.now()
    const previous = challenges.get(normalized)
    if (previous && previous.resendAt > now) {
      throw new Error("Wait before requesting another code.")
    }
    for (const [address, challenge] of challenges) {
      if (challenge.expiresAt <= now) {
        challenges.delete(address)
      }
    }
    const challenge = {
      email: normalized,
      expiresAt: now + CHALLENGE_TTL_MS,
      resendAt: now + RESEND_DELAY_MS,
    }
    challenges.set(normalized, { ...challenge, attempts: 0 })
    return challenge
  })
}

/**
 * Verifies a mock code and creates an account when the email is new.
 * @param email - The challenged email.
 * @param code - The submitted code.
 * @return The signed-in account.
 */
export function verifySignInCode(email: string, code: string): Promise<ParticipantAccount> {
  return simulateRequest(() => {
    const normalized = email.trim().toLowerCase()
    const challenge = challenges.get(normalized)
    if (!challenge || challenge.expiresAt <= Date.now()) {
      throw new Error("This code has expired. Request a new code.")
    }
    if (challenge.attempts >= CHALLENGE_LIMIT) {
      throw new Error("Too many attempts. Request a new code.")
    }
    if (code.trim() !== DEMO_PARTICIPANT_CODE) {
      challenge.attempts += 1
      throw new Error("That code is incorrect. Try again.")
    }

    challenges.delete(normalized)
    const state = readStore()
    const existing = state.participantAccounts.find((account) => account.email === normalized)
    const account = existing ?? {
      id: crypto.randomUUID(),
      email: normalized,
      profile: { ...EMPTY_PROFILE },
      identityVerifiedAt: null,
    }
    writeStore((current) => ({
      ...current,
      participantAccounts: existing
        ? current.participantAccounts
        : [...current.participantAccounts, account],
      participantSessionAccountId: account.id,
    }))
    return account
  })
}

/**
 * Signs out from participant pages while preserving the staff session.
 * @return A promise that resolves when sign-out completes.
 */
export function signOutParticipant(): Promise<void> {
  return simulateRequest(() => {
    writeStore((state) => ({ ...state, participantSessionAccountId: null }))
  })
}

/**
 * Creates a code that does not match any currently assigned code.
 * @param used - All assigned codes, including the code being replaced.
 * @return An unused event code.
 */
function createJoinCode(used: Set<string>): string {
  let code: string
  do {
    const bytes = crypto.getRandomValues(new Uint8Array(CODE_LENGTH))
    const characters = Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length])
    code = `${characters.slice(0, 4).join("")}-${characters.slice(4).join("")}`
  } while (used.has(code))
  return code
}

/**
 * Assigns codes to events created before the participant portal existed.
 * @return Current store with any missing event codes assigned.
 */
function getStoreWithJoinCodes(): StoreState {
  const state = readStore()
  const joinCodes = { ...state.participantJoinCodes }
  const used = new Set(Object.values(joinCodes))
  let changed = false
  for (const event of state.events) {
    if (!joinCodes[event.id]) {
      const code = createJoinCode(used)
      joinCodes[event.id] = code
      used.add(code)
      changed = true
    }
  }
  if (!changed) {
    return state
  }
  return writeStore((current) => ({ ...current, participantJoinCodes: joinCodes }))
}

/**
 * Gets the current code for a published event.
 * @param eventId - Event identifier.
 * @return Its shareable event code.
 */
export function getParticipantJoinCode(eventId: string): Promise<string> {
  return simulateRequest(() => {
    const state = getStoreWithJoinCodes()
    const event = state.events.find(({ id }) => id === eventId)
    if (!event?.publishedAt) {
      throw new Error("Publish this event before sharing a join code.")
    }
    return state.participantJoinCodes[eventId]
  })
}

/**
 * Replaces a published event's public join code.
 * @param eventId - Event identifier.
 * @return The replacement code.
 */
export function regenerateParticipantJoinCode(eventId: string): Promise<string> {
  return simulateRequest(() => {
    const state = getStoreWithJoinCodes()
    const event = state.events.find(({ id }) => id === eventId)
    if (!event?.publishedAt) {
      throw new Error("Publish this event before sharing a join code.")
    }
    const code = createJoinCode(new Set(Object.values(state.participantJoinCodes)))
    writeStore((current) => ({
      ...current,
      participantJoinCodes: { ...current.participantJoinCodes, [eventId]: code },
    }))
    return code
  })
}

/**
 * Finds an account's submitted application or draft for an event.
 * @param state - The current mock workspace.
 * @param eventId - Event identifier.
 * @return A participant application status or null.
 */
function getCurrentStatus(state: StoreState, eventId: string): ParticipantApplicationStatus | null {
  const accountId = state.participantSessionAccountId
  if (!accountId) {
    return null
  }
  const submitted = state.applications.find(
    (application) =>
      application.eventId === eventId && application.participantAccountId === accountId,
  )
  if (submitted) {
    return submitted.status
  }
  const hasDraft = state.participantDrafts.some(
    (draft) => draft.eventId === eventId && draft.accountId === accountId,
  )
  return hasDraft ? "draft" : null
}

/**
 * Resolves public join information and the signed-in account's status.
 * @param code - A link or manually entered event code.
 * @return A result suitable for the join screen.
 */
export function resolveJoinCode(code: string): Promise<JoinResolution> {
  return simulateRequest(() => {
    const normalized = code.trim().toUpperCase()
    if (!normalized) {
      return { kind: "missing" }
    }
    const state = getStoreWithJoinCodes()
    const event = state.events.find(({ id }) => state.participantJoinCodes[id] === normalized)
    if (!event) {
      return { kind: "invalid" }
    }
    if (!event.publishedAt) {
      return { kind: "unpublished" }
    }
    return {
      kind: isParticipantApplicationOpen(event, new Date()) ? "open" : "closed",
      event,
      organizer: state.company.name,
      code: normalized,
      applicationStatus: getCurrentStatus(state, event.id),
    }
  })
}

/**
 * Lists the signed-in participant's drafts and submitted applications.
 * @return Summaries for the switcher, using current staff decisions.
 */
export function listParticipantApplications(): Promise<ParticipantApplicationSummary[]> {
  return simulateRequest(() => {
    const state = readStore()
    const now = new Date()
    const summaries: ParticipantApplicationSummary[] = []
    for (const event of state.events) {
      const status = getCurrentStatus(state, event.id)
      if (status) {
        summaries.push({
          event,
          organizer: state.company.name,
          status,
          phase: getParticipantEventPhase(event, now),
          applicationsOpen: isParticipantApplicationOpen(event, now),
        })
      }
    }
    return summaries
  })
}
