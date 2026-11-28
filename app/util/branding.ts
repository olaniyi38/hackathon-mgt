export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/
export const LOGO_MAX_BYTES = 1024 * 1024
export const LOGO_ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/svg+xml"]
export const LOGO_TOO_LARGE_MESSAGE = "Logo must be 1 MB or smaller."
export const LOGO_TYPE_MESSAGE = "Logo must be a PNG, JPG or SVG file."
export const LOGO_READ_MESSAGE = "Couldn't read that file."

/**
 * Checks whether text is a `#RRGGBB` colour.
 * @param value - Text to test.
 * @return True when the value is a six digit hex colour.
 */
export function isHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value)
}

/**
 * Checks a logo file against the type and size rules.
 * @param file - File chosen by the user.
 * @return An error message, or an empty string when the file is acceptable.
 */
export function validateLogoFile(file: File): string {
  if (!LOGO_ACCEPTED_TYPES.includes(file.type)) {
    return LOGO_TYPE_MESSAGE
  }

  return file.size > LOGO_MAX_BYTES ? LOGO_TOO_LARGE_MESSAGE : ""
}

/**
 * Reads a file into a data URL.
 * @param file - File to read.
 * @return Promise of the data URL string.
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve(String(reader.result))
    }
    reader.onerror = () => {
      reject(new Error(LOGO_READ_MESSAGE))
    }
    reader.readAsDataURL(file)
  })
}
