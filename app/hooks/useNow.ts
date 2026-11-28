import { useEffect, useState } from "react"

const DEFAULT_TICK_MS = 60_000

/**
 * Returns the current moment and re-renders on an interval so time-based
 * labels (phase, countdowns) stay fresh.
 * @param tickMs - Refresh interval in milliseconds.
 * @return The current date.
 */
export function useNow(tickMs: number = DEFAULT_TICK_MS): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, tickMs)

    return () => {
      window.clearInterval(timer)
    }
  }, [tickMs])

  return now
}
