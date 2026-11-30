import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { queryKeys } from "~/services/queryKeys"
import { addTeamMember, listTeams, removeTeamMember, transferOwnership } from "~/services/teams"

interface TeamMemberVariables {
  teamId: string
  applicationId: string
}

export function useTeamsQuery(eventId: string) {
  return useQuery({ queryKey: queryKeys.teams.list(eventId), queryFn: () => listTeams(eventId) })
}

/**
 * Returns a callback that refreshes team-related caches of an event.
 * @param eventId - Event id.
 * @return Function that invalidates the affected queries.
 */
function useInvalidateTeams(eventId: string) {
  const queryClient = useQueryClient()

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.teams.list(eventId) })
    queryClient.invalidateQueries({ queryKey: queryKeys.applications.list(eventId) })
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
  }
}

export function useAddTeamMember(eventId: string) {
  const invalidateTeams = useInvalidateTeams(eventId)

  return useMutation({
    mutationFn: ({ teamId, applicationId }: TeamMemberVariables) =>
      addTeamMember(teamId, applicationId),
    onSuccess: invalidateTeams,
  })
}

export function useRemoveTeamMember(eventId: string) {
  const invalidateTeams = useInvalidateTeams(eventId)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ teamId, applicationId }: TeamMemberVariables) =>
      removeTeamMember(teamId, applicationId),
    onSuccess: () => {
      invalidateTeams()
      queryClient.invalidateQueries({ queryKey: queryKeys.submissions.list(eventId) })
    },
  })
}

export function useTransferOwnership(eventId: string) {
  const invalidateTeams = useInvalidateTeams(eventId)

  return useMutation({
    mutationFn: ({ teamId, applicationId }: TeamMemberVariables) =>
      transferOwnership(teamId, applicationId),
    onSuccess: invalidateTeams,
  })
}
