import { useQuery } from "@tanstack/react-query"

import { getDashboardSummary } from "~/services/dashboard"
import { queryKeys } from "~/services/queryKeys"

export function useDashboardQuery() {
  return useQuery({ queryKey: queryKeys.dashboard.summary, queryFn: getDashboardSummary })
}
