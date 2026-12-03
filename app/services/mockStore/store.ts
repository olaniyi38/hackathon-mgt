import { createSeedState, STORE_VERSION } from "./seed"
import type { StoreState } from "./types"

export { STORE_VERSION }
export const STORE_KEY = "hackathon-mgt.store.v1"
export const MOCK_LATENCY_MS = 250

let cachedState: StoreState | null = null
let cachedRaw: string | null | undefined

/**
 * Saves the state to localStorage, ignoring storage failures (private mode, quota).
 * @param state - State to persist.
 */
function persist(state: StoreState): void {
  try {
    const raw = JSON.stringify(state)
    localStorage.setItem(STORE_KEY, raw)
    cachedRaw = raw
  } catch {
    // The in-memory cache still holds the state for this session.
  }
}

/**
 * Reads the browser copy. An inaccessible store leaves the in-memory copy usable.
 * @return Stored JSON, null for a missing copy, or undefined when unavailable.
 */
function readStoredValue(): string | null | undefined {
  try {
    return localStorage.getItem(STORE_KEY)
  } catch {
    return undefined
  }
}

/**
 * Parses the stored state when it is present and current.
 * @param raw - The browser copy of the workspace.
 * @return The stored state, or `null` when missing, unreadable or from another version.
 */
function loadStoredState(raw: string | null | undefined): StoreState | null {
  if (!raw) {
    return null
  }
  try {
    const parsed = JSON.parse(raw) as StoreState
    if (parsed.version !== STORE_VERSION) {
      return null
    }

    return {
      ...parsed,
      participantAccounts: parsed.participantAccounts ?? [],
      participantDrafts: parsed.participantDrafts ?? [],
      participantSessionAccountId: parsed.participantSessionAccountId ?? null,
      participantJoinCodes: parsed.participantJoinCodes ?? {},
      participantResults: parsed.participantResults ?? [],
      participantReadNotifications: parsed.participantReadNotifications ?? {},
      participantTeamInvitations: parsed.participantTeamInvitations ?? [],
    }
  } catch {
    return null
  }
}

/**
 * Reads the store, seeding it on first use or when the saved copy is stale.
 * @return The current state.
 */
export function readStore(): StoreState {
  const raw = readStoredValue()
  if (cachedState && (raw === undefined || raw === cachedRaw)) {
    return cachedState
  }

  cachedRaw = raw
  const stored = loadStoredState(raw)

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
 * Watches workspace changes made by other tabs on the same demo origin.
 * @param onChange - Callback receiving the latest stored workspace.
 * @return Unsubscribe callback.
 */
export function subscribeToStoreChanges(onChange: (state: StoreState) => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.storageArea === localStorage && (event.key === STORE_KEY || event.key === null)) {
      onChange(readStore())
    }
  }
  window.addEventListener("storage", handleStorage)
  return () => window.removeEventListener("storage", handleStorage)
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
