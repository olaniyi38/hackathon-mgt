const MAX_INITIALS = 2

/**
 * Builds up to two uppercase initials from the first letters of the first words of a name.
 * @param name - Full name, such as "Alex Morgan".
 * @return Initials such as "AM"; an empty string for a blank name.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.slice(0, MAX_INITIALS).map((word) => word.charAt(0).toUpperCase())
  return letters.join("")
}
