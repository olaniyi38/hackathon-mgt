import { useQuery } from "@tanstack/react-query"

import { queryKeys } from "~/services/queryKeys"
import { listSubmissions } from "~/services/submissions"

export function useSubmissionsQuery(eventId: string) {
  return useQuery({
    queryKey: queryKeys.submissions.list(eventId),
    queryFn: () => listSubmissions(eventId),
  })
}
