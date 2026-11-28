import type { Submission } from "~/features/submissions/types"

import { readStore, simulateRequest } from "../mockStore/store"

/**
 * Lists an event's submissions.
 * @param eventId - Event id.
 * @return Promise of the submissions.
 */
export function listSubmissions(eventId: string): Promise<Submission[]> {
  return simulateRequest(() =>
    readStore().submissions.filter((submission) => submission.eventId === eventId),
  )
}
