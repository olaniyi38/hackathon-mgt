import type { Company } from "~/services/mockStore/types"

import type { HackathonEvent } from "./types"

export const PUBLIC_EVENT_HOST = "hackathonhub.com"
export const PUBLIC_URL_PROTOCOL = "https://"

/**
 * Builds the public event page address without a protocol.
 * @param company - Company that owns the event.
 * @param event - Published event.
 * @return "{host}/{company slug}/{event slug}".
 */
export function getPublicEventUrl(
  company: Pick<Company, "slug">,
  event: Pick<HackathonEvent, "slug">,
): string {
  return `${PUBLIC_EVENT_HOST}/${company.slug}/${event.slug}`
}
