export type ParticipantOutcome = "winner" | "finalist" | "participant"

export interface PublishedParticipantResult {
  teamId: string
  projectName: string
  outcome: ParticipantOutcome
  feedback: string[]
}

export interface ParticipantResultPublication {
  eventId: string
  publishedAt: string
  results: PublishedParticipantResult[]
}

export type ParticipantNotificationKind = "application" | "invite" | "deadline" | "results"

export interface ParticipantNotification {
  id: string
  kind: ParticipantNotificationKind
  eventId: string
  eventName: string
  title: string
  detail: string
  occurredAt: string
  href: string
  read: boolean
}
