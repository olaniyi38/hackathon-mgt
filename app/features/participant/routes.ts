export const participantKeys = {
  all: ["participant"] as const,
  session: ["participant", "session"] as const,
  switcher: ["participant", "switcher"] as const,
  notifications: ["participant", "notifications"] as const,
  results: (eventId: string) => ["participant", "results", eventId] as const,
  publication: (eventId: string) => ["participant", "publication", eventId] as const,
  resources: (eventId: string) => ["participant", "resources", eventId] as const,
  joinCode: (eventId: string) => ["participant", "joinCode", eventId] as const,
  eventHeader: (eventId: string) => ["participant", "eventHeader", eventId] as const,
  application: (eventId: string) => ["participant", "application", eventId] as const,
}

export const participantPaths = {
  home: "/participant",
  signIn: "/participant/sign-in",
  switcher: "/participant/hackathons",
  profile: "/participant/profile",
  notifications: "/participant/notifications",
  join: "/join",
  invite: (inviteId: string) => `/participant/invite/${encodeURIComponent(inviteId)}`,
}

/**
 * Builds a participant join link for an event code.
 * @param origin - The app origin.
 * @param code - An event join code.
 * @return The shareable URL.
 */
export function getParticipantJoinUrl(origin: string, code: string): string {
  const url = new URL(participantPaths.join, origin)
  url.searchParams.set("code", code)
  return url.toString()
}
