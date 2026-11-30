import { useQuery } from "@tanstack/react-query"

import { getDashboardSummary, getOrganizerDashboard } from "~/services/dashboard"
import { queryKeys } from "~/services/queryKeys"

export function useDashboardQuery() {
  return useQuery({ queryKey: queryKeys.dashboard.summary, queryFn: getDashboardSummary })
}

export function useOrganizerDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.dashboard.organizer,
    queryFn: getOrganizerDashboard,
  })
}
