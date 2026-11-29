import { useSession } from "~/context/SessionContext"
import { readStore } from "~/services/mockStore/store"

/**
 * Finds the signed-in judge's member id.
 * @return The session user's id, or the stored judge persona while members are loading.
 */
export function useJudgeId(): string {
  const session = useSession()
  return session.currentUser?.id ?? readStore().currentJudgeId
}
