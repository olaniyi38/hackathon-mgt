import { differenceInSeconds, formatDistanceStrict } from "date-fns"

import type { SaveState } from "./useEventDraft"

export const JUST_NOW_SECONDS = 10
export const SAVING_LABEL = "Saving…"
export const SAVE_ERROR_LABEL = "Couldn't save · Retrying…"
export const NOT_SAVED_LABEL = "Not saved yet"

/**
 * Builds the text shown beside the "Save and exit" button.
 * @param saveState - Current autosave state.
 * @param lastSavedAt - When the draft was last stored, or null.
 * @param now - Current time, passed in so the label can be refreshed and tested.
 * @return The status label.
 */
export function getSaveStatusLabel(
  saveState: SaveState,
  lastSavedAt: Date | null,
  now: Date,
): string {
  if (saveState === "saving") {
    return SAVING_LABEL
  }

  if (saveState === "error") {
    return SAVE_ERROR_LABEL
  }

  if (!lastSavedAt) {
    return NOT_SAVED_LABEL
  }

  if (differenceInSeconds(now, lastSavedAt) < JUST_NOW_SECONDS) {
    return "Draft saved · just now"
  }

  return `Draft saved · ${formatDistanceStrict(lastSavedAt, now)} ago`
}
