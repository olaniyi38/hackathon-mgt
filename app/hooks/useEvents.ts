import { participantKeys } from "~/features/participant/routes"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import toast from "react-hot-toast"

import {
  createDraftEvent,
  deleteEvent,
  getEvent,
  listEvents,
  publishEvent,
  updateEventDraft,
  updatePublishedEvent,
  type EventDraftPatch,
  type PublishedEventPatch,
} from "~/services/events"
import { queryKeys } from "~/services/queryKeys"
import type { HackathonEvent } from "~/features/events/types"

const SETUP_DETAILS_PATH = "details"

/**
 * Builds the setup wizard URL for an event step.
 * @param eventId - Event id.
 * @param stepSegment - Route segment of the step.
 * @return The setup path.
 */
export function getSetupPath(eventId: string, stepSegment: string): string {
  return `/events/${eventId}/setup/${stepSegment}`
}

export function useEventsQuery() {
  return useQuery({ queryKey: queryKeys.events.list, queryFn: listEvents })
}

export function useEventQuery(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events.detail(id ?? ""),
    queryFn: () => getEvent(id ?? ""),
    enabled: Boolean(id),
  })
}

export function useCreateEvent() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: createDraftEvent,
    onSuccess: (created) => {
      queryClient.setQueryData(queryKeys.events.detail(created.id), created)
      queryClient.invalidateQueries({ queryKey: queryKeys.events.list })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      navigate(getSetupPath(created.id, SETUP_DETAILS_PATH))
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

interface UpdateDraftVariables {
  id: string
  patch: EventDraftPatch
}

export function useUpdateEventDraft() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, patch }: UpdateDraftVariables) => updateEventDraft(id, patch),
    onSuccess: (updated: HackathonEvent) => {
      queryClient.setQueryData(queryKeys.events.detail(updated.id), updated)
      queryClient.invalidateQueries({ queryKey: queryKeys.events.list })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
    },
  })
}

export function usePublishEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: publishEvent,
    onSuccess: (published: HackathonEvent) => {
      queryClient.setQueryData(queryKeys.events.detail(published.id), published)
      queryClient.invalidateQueries({ queryKey: queryKeys.events.list })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}

interface UpdatePublishedVariables {
  id: string
  patch: PublishedEventPatch
}

export function useUpdatePublishedEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, patch }: UpdatePublishedVariables) => updatePublishedEvent(id, patch),
    onSuccess: (updated: HackathonEvent) => {
      queryClient.setQueryData(queryKeys.events.detail(updated.id), updated)
      queryClient.invalidateQueries({ queryKey: participantKeys.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.events.list })
      queryClient.invalidateQueries({ queryKey: queryKeys.judging.assignments(updated.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.judging.scores(updated.id) })
    },
  })
}

export function useDeleteEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries()
    },
  })
}
