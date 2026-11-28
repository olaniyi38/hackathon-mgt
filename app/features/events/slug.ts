const MAX_SLUG_LENGTH = 60

/**
 * Turns free text into a URL slug.
 * @param text - Text such as an event name.
 * @return Lowercase, hyphen-separated slug of at most 60 characters.
 */
export function slugify(text: string): string {
  const hyphenated = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  return hyphenated.slice(0, MAX_SLUG_LENGTH).replace(/-+$/g, "")
}
