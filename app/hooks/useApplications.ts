import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { decideApplications, listApplications } from "~/services/applications"
import { participantKeys } from "~/features/participant/routes"
import { queryKeys } from "~/services/queryKeys"

export function useApplicationsQuery(eventId: string) {
  return useQuery({
    queryKey: queryKeys.applications.list(eventId),
    queryFn: () => listApplications(eventId),
  })
}

export function useDecideApplications(eventId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: decideApplications,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: participantKeys.switcher })
      queryClient.invalidateQueries({ queryKey: participantKeys.notifications })
      queryClient.invalidateQueries({ queryKey: participantKeys.results(eventId) })
      queryClient.invalidateQueries({ queryKey: participantKeys.resources(eventId) })
      queryClient.invalidateQueries({ queryKey: participantKeys.application(eventId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.applications.list(eventId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.list(eventId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.submissions.list(eventId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.judging.assignments(eventId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
    },
  })
}
