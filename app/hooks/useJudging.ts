import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  assignAllJudgesToUnassigned,
  listAssignments,
  listScores,
  releaseScores,
  setSubmissionJudges,
} from "~/services/judging"
import { queryKeys } from "~/services/queryKeys"

interface SetJudgesVariables {
  submissionId: string
  judgeIds: string[]
}

export function useAssignmentsQuery(eventId: string) {
  return useQuery({
    queryKey: queryKeys.judging.assignments(eventId),
    queryFn: () => listAssignments(eventId),
  })
}

export function useScoresQuery(eventId: string) {
  return useQuery({
    queryKey: queryKeys.judging.scores(eventId),
    queryFn: () => listScores(eventId),
  })
}

/**
 * Returns a callback that refreshes judging caches of an event.
 * @param eventId - Event id.
 * @return Function that invalidates the affected queries.
 */
function useInvalidateJudging(eventId: string) {
  const queryClient = useQueryClient()

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.judging.assignments(eventId) })
    queryClient.invalidateQueries({ queryKey: queryKeys.judging.scores(eventId) })
  }
}

export function useSetSubmissionJudges(eventId: string) {
  const invalidateJudging = useInvalidateJudging(eventId)

  return useMutation({
    mutationFn: ({ submissionId, judgeIds }: SetJudgesVariables) =>
      setSubmissionJudges(submissionId, judgeIds),
    onSuccess: invalidateJudging,
  })
}

export function useAssignAllJudges(eventId: string) {
  const invalidateJudging = useInvalidateJudging(eventId)

  return useMutation({
    mutationFn: () => assignAllJudgesToUnassigned(eventId),
    onSuccess: invalidateJudging,
  })
}

export function useReleaseScores(eventId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => releaseScores(eventId),
    onSuccess: (released) => {
      queryClient.setQueryData(queryKeys.events.detail(eventId), released)
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
    },
  })
}
