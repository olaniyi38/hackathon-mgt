const FALLBACK_NAME = "there"

/**
 * Picks the first name used in the dashboard greeting.
 * @param name - Full name of the signed-in user, if any.
 * @return The first word of the name, or "there" when unknown.
 */
export function getFirstName(name: string | undefined): string {
  if (!name) {
    return FALLBACK_NAME
  }

  const [firstName] = name.split(" ")
  return firstName || FALLBACK_NAME
}
