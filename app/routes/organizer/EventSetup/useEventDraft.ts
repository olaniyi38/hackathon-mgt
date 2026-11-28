import { useCallback, useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"

import type { HackathonEvent } from "~/features/events/types"
import { useDebouncedCallback } from "~/hooks/useDebouncedCallback"
import { useEventQuery, useUpdateEventDraft } from "~/hooks/useEvents"
import type { EventDraftPatch } from "~/services/events"

export type SaveState = "idle" | "saving" | "saved" | "error"

export const AUTOSAVE_DEBOUNCE_MS = 600
export const AUTOSAVE_RETRY_DELAY_MS = 2000
export const SAVE_ERROR_MESSAGE = "Couldn't save draft. Retrying…"

/**
 * Resolves after a delay.
 * @param delayMs - Time to wait.
 * @return Promise that resolves once the delay has passed.
 */
function wait(delayMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs)
  })
}

/**
 * Holds an editable copy of an event and saves changes to it automatically.
 * Edits apply to local state at once; they are merged and stored after a quiet period.
 * @param eventId - Id of the event being edited.
 * @return The draft, the update and flush functions, and the autosave status.
 */
export function useEventDraft(eventId: string) {
  const query = useEventQuery(eventId)
  const mutation = useUpdateEventDraft()
  const [draft, setDraft] = useState<HackathonEvent | null>(null)
  const [saveState, setSaveState] = useState<SaveState>("idle")
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const pendingPatchRef = useRef<EventDraftPatch>({})
  const saveChainRef = useRef<Promise<void>>(Promise.resolve())
  const baseRef = useRef<HackathonEvent | undefined>(undefined)
  const { mutateAsync } = mutation

  baseRef.current = query.data
  const event = draft ?? query.data ?? null

  // Stores the pending patch once. On failure the patch is put back so a later save includes it.
  const storePendingPatch = useCallback((): Promise<void> => {
    const patch = pendingPatchRef.current
    pendingPatchRef.current = {}

    return mutateAsync({ id: eventId, patch })
      .then(() => undefined)
      .catch((error: Error) => {
        pendingPatchRef.current = { ...patch, ...pendingPatchRef.current }
        throw error
      })
  }, [eventId, mutateAsync])

  const markSaved = useCallback(() => {
    setSaveState("saved")
    setLastSavedAt(new Date())
  }, [])

  // Never rejects. A failed save shows a toast and is retried once after a short delay.
  const runSave = useCallback((): Promise<void> => {
    if (Object.keys(pendingPatchRef.current).length === 0) {
      return Promise.resolve()
    }

    setSaveState("saving")

    return storePendingPatch()
      .then(markSaved)
      .catch(() => {
        setSaveState("error")
        toast.error(SAVE_ERROR_MESSAGE)

        return wait(AUTOSAVE_RETRY_DELAY_MS)
          .then(storePendingPatch)
          .then(markSaved)
          .catch(() => {
            setSaveState("error")
          })
      })
  }, [markSaved, storePendingPatch])

  // Saves are chained so they reach the store in the order the edits were made.
  const save = useCallback((): Promise<void> => {
    saveChainRef.current = saveChainRef.current.then(runSave)
    return saveChainRef.current
  }, [runSave])

  const saveRef = useRef(save)

  useEffect(() => {
    saveRef.current = save
  }, [save])

  const handleDebouncedSave = useCallback(() => {
    save()
  }, [save])

  const debouncedSave = useDebouncedCallback(handleDebouncedSave, AUTOSAVE_DEBOUNCE_MS)
  const { call: callDebouncedSave, cancel: cancelDebouncedSave } = debouncedSave

  // Edits made just before leaving the page must not be lost.
  useEffect(() => {
    return () => {
      saveRef.current()
    }
  }, [])

  const update = useCallback(
    (patch: EventDraftPatch) => {
      setDraft((previous) => {
        const base = previous ?? baseRef.current
        return base ? { ...base, ...patch } : previous
      })
      pendingPatchRef.current = { ...pendingPatchRef.current, ...patch }
      callDebouncedSave()
    },
    [callDebouncedSave],
  )

  const flushPending = useCallback((): Promise<void> => {
    cancelDebouncedSave()
    return save()
  }, [cancelDebouncedSave, save])

  return {
    event,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    update,
    flushPending,
    saveState,
    lastSavedAt,
  }
}
