import { useCallback, useEffect, useRef } from "react"

export interface DebouncedCallback<Args extends unknown[]> {
  call: (...args: Args) => void
  cancel: () => void
  flush: () => void
}

/**
 * Debounces a callback; the latest arguments win. Pending calls are cancelled on unmount.
 * @param callback - Function to debounce.
 * @param delayMs - Quiet period before the callback fires.
 * @return Stable call, cancel and flush functions.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number,
): DebouncedCallback<Args> {
  const callbackRef = useRef(callback)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingArgsRef = useRef<Args | null>(null)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = null
    pendingArgsRef.current = null
  }, [])

  const flush = useCallback(() => {
    const pendingArgs = pendingArgsRef.current

    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = null
    pendingArgsRef.current = null

    if (pendingArgs) {
      callbackRef.current(...pendingArgs)
    }
  }, [])

  const call = useCallback(
    (...args: Args) => {
      pendingArgsRef.current = args

      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }

      timerRef.current = setTimeout(flush, delayMs)
    },
    [delayMs, flush],
  )

  useEffect(() => cancel, [cancel])

  return { call, cancel, flush }
}
