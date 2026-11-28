import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"

import {
  changeMemberRole,
  inviteMember,
  listMembers,
  removeMember,
  resendInvitation,
  type InviteMemberInput,
} from "~/services/people"
import { queryKeys } from "~/services/queryKeys"
import type { MemberRole } from "~/features/people/types"

export const RESEND_SUCCESS_MESSAGE = "Invitation resent"
export const ROLE_SUCCESS_MESSAGE = "Role updated"

/**
 * Returns a callback that refreshes people, dashboard and events (judges) caches.
 * @return Function that invalidates the affected queries.
 */
function useInvalidatePeople() {
  const queryClient = useQueryClient()

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.people.list })
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.summary })
    queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
  }
}

export function useMembersQuery() {
  return useQuery({ queryKey: queryKeys.people.list, queryFn: listMembers })
}

export function useInviteMember() {
  const invalidatePeople = useInvalidatePeople()

  return useMutation({
    mutationFn: (input: InviteMemberInput) => inviteMember(input),
    onSuccess: () => {
      invalidatePeople()
    },
  })
}

export function useResendInvitation() {
  const invalidatePeople = useInvalidatePeople()

  return useMutation({
    mutationFn: (id: string) => resendInvitation(id),
    onSuccess: () => {
      invalidatePeople()
      toast.success(RESEND_SUCCESS_MESSAGE)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

interface ChangeRoleVariables {
  id: string
  role: MemberRole
}

export function useChangeMemberRole() {
  const invalidatePeople = useInvalidatePeople()

  return useMutation({
    mutationFn: ({ id, role }: ChangeRoleVariables) => changeMemberRole(id, role),
    onSuccess: () => {
      invalidatePeople()
      toast.success(ROLE_SUCCESS_MESSAGE)
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

export function useRemoveMember() {
  const invalidatePeople = useInvalidatePeople()

  return useMutation({
    mutationFn: (id: string) => removeMember(id),
    onSuccess: () => {
      invalidatePeople()
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
