import { createSeedState, STORE_VERSION } from "./seed"
import type { StoreState } from "./types"

export { STORE_VERSION }
export const STORE_KEY = "hackathon-mgt.store.v1"
export const MOCK_LATENCY_MS = 250

let cachedState: StoreState | null = null

/**
 * Saves the state to localStorage, ignoring storage failures (private mode, quota).
 * @param state - State to persist.
 */
function persist(state: StoreState): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state))
  } catch {
    // The in-memory cache still holds the state for this session.
  }
}

/**
 * Parses the stored state when it is present and current.
 * @return The stored state, or `null` when missing, unreadable or from another version.
 */
function loadStoredState(): StoreState | null {
  try {
    const raw = localStorage.getItem(STORE_KEY)

    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as StoreState
    return parsed.version === STORE_VERSION ? parsed : null
  } catch {
    return null
  }
}

/**
 * Reads the store, seeding it on first use or when the saved copy is stale.
 * @return The current state.
 */
export function readStore(): StoreState {
  if (cachedState) {
    return cachedState
  }

  const stored = loadStoredState()

  if (stored) {
    cachedState = stored
    return stored
  }

  const seeded = createSeedState(new Date())
  cachedState = seeded
  persist(seeded)
  return seeded
}

/**
 * Applies an update to the store and saves the result.
 * @param updater - Receives the current state and returns the next one.
 * @return The new state.
 */
export function writeStore(updater: (state: StoreState) => StoreState): StoreState {
  const next = updater(readStore())
  cachedState = next
  persist(next)
  return next
}

/**
 * Discards saved data and restores the seed.
 * @return The freshly seeded state.
 */
export function resetStore(): StoreState {
  try {
    localStorage.removeItem(STORE_KEY)
  } catch {
    // Nothing to clear when storage is unavailable.
  }

  cachedState = null
  return readStore()
}

/**
 * Runs a store operation after the mock latency, like a network call.
 * @param operation - Synchronous work against the store; throwing rejects the promise.
 * @return Promise of the operation's result.
 */
export function simulateRequest<Result>(operation: () => Result): Promise<Result> {
  return new Promise<Result>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(operation())
      } catch (error) {
        reject(error)
      }
    }, MOCK_LATENCY_MS)
  })
}
