import type { HackathonEvent } from "~/features/events/types"
import type { Member } from "~/features/people/types"

export type ApplicationStatus = "pending" | "approved" | "rejected"

export interface Company {
  id: string
  name: string
  slug: string
  logoDataUrl: string | null
  brandColor: string
  supportEmail: string
}

export interface ApplicationRecord {
  id: string
  eventId: string
  name: string
  email: string
  appliedAt: string
  status: ApplicationStatus
}

export interface StoreState {
  version: number
  company: Company
  members: Member[]
  events: HackathonEvent[]
  applications: ApplicationRecord[]
  currentUserId: string
}
