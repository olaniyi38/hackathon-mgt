import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  assignAllJudgesToUnassigned,
  getMyAssignment,
  listAssignments,
  listMyAssignments,
  listScores,
  saveScore,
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

export function useMyAssignmentsQuery(judgeId: string) {
  return useQuery({
    queryKey: queryKeys.judging.mine(judgeId),
    queryFn: () => listMyAssignments(judgeId),
  })
}

export function useMyAssignmentQuery(assignmentId: string, judgeId: string) {
  return useQuery({
    queryKey: queryKeys.judging.myAssignment(assignmentId),
    queryFn: () => getMyAssignment(assignmentId, judgeId),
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
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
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

/**
 * Saves a judge's score and refreshes the judge's lists and the organizer's score views.
 * @param judgeId - Signed-in judge id.
 * @param eventId - Event of the assignment.
 * @return Mutation that calls `saveScore`.
 */
export function useSaveScore(judgeId: string, eventId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveScore,
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.judging.mine(judgeId) })
      queryClient.invalidateQueries({
        queryKey: queryKeys.judging.myAssignment(saved.assignmentId),
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.judging.scores(eventId) })
    },
  })
}
