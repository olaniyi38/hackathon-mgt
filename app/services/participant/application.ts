import { isParticipantApplicationOpen } from "~/features/participant/eventTiming"
import type { StoreState } from "~/services/mockStore/types"
import type { ParticipantDraft } from "~/features/participant/types"
import { validateApplication } from "~/features/participant/application/validation"
import { readStore, simulateRequest, writeStore } from "~/services/mockStore/store"
import { blockParticipantInvitesForApplication } from "./invitationBlocks"
import { hasAcceptedParticipantInvite } from "./inviteAccess"

/**
 * Loads the current participant, event, draft and submitted application.
 * @param eventId - Event identifier.
 * @param code - The public join code, if used.
 * @param inviteId - The accepted invitation, if used.
 * @return Application view data.
 */
export function loadParticipantApplication(eventId: string, code = "", inviteId = "") {
  return simulateRequest(() => {
    const state = readStore()
    const account = state.participantAccounts.find(
      (item) => item.id === state.participantSessionAccountId,
    )
    const event = state.events.find((item) => item.id === eventId)
    if (!account || !event) throw new Error("We couldn't find this event or your account.")
    const draft = state.participantDrafts.find(
      (item) => item.accountId === account.id && item.eventId === eventId,
    )
    const application = state.applications.find(
      (item) => item.eventId === eventId && item.participantAccountId === account.id,
    )
    const closed = !isParticipantApplicationOpen(event, new Date())
    const allowed = Boolean(
      draft ||
      application ||
      hasAcceptedParticipantInvite(state, account, eventId, inviteId) ||
      (code.trim() &&
        state.participantJoinCodes[event.id]?.toUpperCase() === code.trim().toUpperCase()),
    )
    return { account, event, draft, application, closed, allowed }
  })
}

/**
 * Checks that the participant may create or change this application.
 * @param state - Current store state.
 * @param draft - Application being edited.
 * @param code - Event code when beginning an application.
 * @param inviteId - The accepted invitation, if used.
 * @return The account and event for the application.
 */
function requireEditableApplication(
  state: StoreState,
  draft: ParticipantDraft,
  code: string,
  inviteId: string,
) {
  const account = state.participantAccounts.find(
    (item) => item.id === state.participantSessionAccountId,
  )
  const event = state.events.find((item) => item.id === draft.eventId)
  if (!account || account.id !== draft.accountId || !event) {
    throw new Error("This event isn't available.")
  }
  if (!isParticipantApplicationOpen(event, new Date())) {
    throw new Error("Applications for this event have closed.")
  }
  if (
    state.applications.some(
      (item) => item.eventId === event.id && item.participantAccountId === account.id,
    )
  ) {
    throw new Error("You already have an application for this event.")
  }
  const existing = state.participantDrafts.some(
    (item) => item.accountId === account.id && item.eventId === event.id,
  )
  const normalizedCode = code.trim().toUpperCase()
  const activeCode = state.participantJoinCodes[event.id]?.trim().toUpperCase()
  const hasValidCode = Boolean(normalizedCode && activeCode === normalizedCode)
  const hasInvite = hasAcceptedParticipantInvite(state, account, event.id, inviteId)
  if (!existing && !hasValidCode && !hasInvite) {
    throw new Error("Enter a valid event code to apply.")
  }
  return { account, event }
}

/**
 * Saves a draft and account profile after verifying the event remains open.
 * @param draft - Application being edited.
 * @param code - Event join code for a new draft.
 * @param inviteId - The accepted invitation, if used.
 * @return The saved draft.
 */
export function saveParticipantDraft(draft: ParticipantDraft, code: string, inviteId = "") {
  return simulateRequest(() => {
    writeStore((state) => {
      const { account, event } = requireEditableApplication(state, draft, code, inviteId)
      return {
        ...state,
        participantAccounts: state.participantAccounts.map((item) =>
          item.id === account.id ? { ...item, profile: { ...draft.profile } } : item,
        ),
        participantDrafts: [
          ...state.participantDrafts.filter(
            (item) => item.accountId !== account.id || item.eventId !== event.id,
          ),
          structuredClone(draft),
        ],
      }
    })
    return draft
  })
}

/**
 * Simulates account-level identity verification.
 * @return Updated verification time.
 */
export function verifyParticipantIdentity() {
  return simulateRequest(() => {
    const at = new Date().toISOString()
    writeStore((state) => {
      if (!state.participantSessionAccountId) throw new Error("Sign in to verify your identity.")
      return {
        ...state,
        participantAccounts: state.participantAccounts.map((item) =>
          item.id === state.participantSessionAccountId
            ? { ...item, identityVerifiedAt: at }
            : item,
        ),
      }
    })
    return at
  })
}

/**
 * Submits a validated draft as a staff-visible pending application.
 * @param draft - Completed application.
 * @param code - Join code for a new draft.
 * @return Submitted application id.
 */
export function submitParticipantApplication(draft: ParticipantDraft, code: string, inviteId = "") {
  return simulateRequest(() => {
    const id = `application-${crypto.randomUUID()}`
    const at = new Date().toISOString()
    writeStore((state) => {
      const { account, event } = requireEditableApplication(state, draft, code, inviteId)
      if (
        Object.keys(validateApplication(draft, event, Boolean(account.identityVerifiedAt))).length
      )
        throw new Error("Complete the required fields before submitting.")
      const application = {
        id,
        eventId: event.id,
        participantAccountId: account.id,
        profileSnapshot: { ...draft.profile },
        name: `${draft.profile.firstName.trim()} ${draft.profile.lastName.trim()}`,
        email: account.email,
        appliedAt: at,
        status: "pending" as const,
        answers: event.questions.map((question) => ({
          questionId: question.id,
          question: question.text,
          answer: draft.answers[question.id]?.trim() ?? "",
        })),
        eligibility: event.eligibility
          .filter((rule) => rule.enabled)
          .map((rule) => ({
            ruleId: rule.id,
            label: rule.label,
            confirmed: Boolean(draft.eligibility[rule.id]),
          })),
        teamId: null,
        history: [
          {
            id: `${id}-submitted`,
            action: "submitted" as const,
            at,
            actorName: account.email,
            reason: null,
          },
        ],
      }
      return {
        ...state,
        applications: [...state.applications, application],
        participantAccounts: state.participantAccounts.map((item) =>
          item.id === account.id ? { ...item, profile: { ...draft.profile } } : item,
        ),
        participantDrafts: state.participantDrafts.filter(
          (item) => item.accountId !== account.id || item.eventId !== event.id,
        ),
      }
    })
    return id
  })
}

/**
 * Withdraws a pending application for the signed-in account.
 * @param eventId - Event identifier.
 * @return Promise when complete.
 */
export function withdrawParticipantApplication(eventId: string) {
  return simulateRequest(() => {
    writeStore((state) => {
      const account = state.participantAccounts.find(
        (item) => item.id === state.participantSessionAccountId,
      )
      const application = state.applications.find(
        (item) => item.eventId === eventId && item.participantAccountId === account?.id,
      )
      if (!account || !application || application.status !== "pending")
        throw new Error("Only pending applications can be withdrawn.")
      const at = new Date().toISOString()
      return {
        ...blockParticipantInvitesForApplication(state, application, "withdrawn", at),
        applications: state.applications.map((item) =>
          item.id === application.id
            ? {
                ...item,
                status: "withdrawn" as const,
                history: [
                  ...item.history,
                  {
                    id: `${item.id}-withdrawn-${at}`,
                    action: "withdrawn" as const,
                    at,
                    actorName: account.email,
                    reason: null,
                  },
                ],
              }
            : item,
        ),
      }
    })
  })
}
