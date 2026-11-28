import { useCallback, useMemo, useState, type ChangeEvent } from "react"
import { CalendarDays, Plus, Search } from "lucide-react"
import { useSearchParams } from "react-router"

import EmptyState from "~/components/EmptyState"
import PageHeader from "~/components/PageHeader"
import QueryError from "~/components/QueryError"
import { EVENT_STATUS_LABELS, getEventStatus } from "~/features/events/status"
import type { EventStatus } from "~/features/events/types"
import { useCreateEvent, useEventsQuery } from "~/hooks/useEvents"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"
import { Skeleton } from "~/shadcn/ui/skeleton"

import EventsTable from "./components/EventsTable"
import {
  EVENTS_PAGE_SIZE,
  filterEvents,
  STATUS_FILTER_ALL,
  type EventWithStatus,
  type StatusFilter,
} from "./eventActions"
import styles from "./styles.module.css"

const SEARCH_PARAM = "q"
const STATUS_PARAM = "status"
const SKELETON_ROWS = 5
const SKELETON_KEYS = Array.from({ length: SKELETON_ROWS }, (_, index) => `row-${index}`)

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: STATUS_FILTER_ALL, label: "All Status" },
  ...(Object.keys(EVENT_STATUS_LABELS) as EventStatus[]).map((status) => ({
    value: status,
    label: EVENT_STATUS_LABELS[status],
  })),
]

/**
 * Reads a status filter from the URL, ignoring unknown values.
 * @param raw - Raw `status` query value.
 * @return A valid filter, defaulting to "all".
 */
function parseStatusFilter(raw: string | null): StatusFilter {
  const known = STATUS_OPTIONS.some((option) => option.value === raw)
  return known ? (raw as StatusFilter) : STATUS_FILTER_ALL
}

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [pageNumber, setPageNumber] = useState(1)
  const eventsQuery = useEventsQuery()
  const createEvent = useCreateEvent()
  const search = searchParams.get(SEARCH_PARAM) ?? ""
  const status = parseStatusFilter(searchParams.get(STATUS_PARAM))

  const entries = useMemo<EventWithStatus[]>(() => {
    const now = new Date()
    const events = eventsQuery.data ?? []
    return events.map((event) => ({ event, status: getEventStatus(event, now) }))
  }, [eventsQuery.data])

  const filtered = useMemo(() => filterEvents(entries, search, status), [entries, search, status])
  const pageCount = Math.max(1, Math.ceil(filtered.length / EVENTS_PAGE_SIZE))
  const currentPage = Math.min(pageNumber, pageCount)
  const pageStart = (currentPage - 1) * EVENTS_PAGE_SIZE
  const pageEntries = filtered.slice(pageStart, pageStart + EVENTS_PAGE_SIZE)
  const showPagination = filtered.length > EVENTS_PAGE_SIZE

  const updateParam = useCallback(
    (name: string, value: string) => {
      const next = new URLSearchParams(searchParams)

      if (value) {
        next.set(name, value)
      } else {
        next.delete(name)
      }

      setSearchParams(next, { replace: true })
      setPageNumber(1)
    },
    [searchParams, setSearchParams],
  )

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    updateParam(SEARCH_PARAM, event.target.value)
  }

  const handleStatusChange = (value: StatusFilter | null) => {
    updateParam(STATUS_PARAM, value && value !== STATUS_FILTER_ALL ? value : "")
  }

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true })
    setPageNumber(1)
  }

  const handleCreate = () => {
    createEvent.mutate()
  }

  const handleRetry = () => {
    eventsQuery.refetch()
  }

  const handlePrevious = () => {
    setPageNumber(currentPage - 1)
  }

  const handleNext = () => {
    setPageNumber(currentPage + 1)
  }

  const createButton = (
    <Button
      type="button"
      className={styles.create}
      onClick={handleCreate}
      disabled={createEvent.isPending}>
      <Plus size={18} aria-hidden="true" />
      Create event
    </Button>
  )

  let body
  if (eventsQuery.isPending) {
    body = (
      <div className={styles.skeletons}>
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className={styles.skeletonRow} />
        ))}
      </div>
    )
  } else if (eventsQuery.isError) {
    body = <QueryError message="We couldn't load your events." onRetry={handleRetry} />
  } else if (entries.length === 0) {
    body = (
      <EmptyState
        icon={CalendarDays}
        title="No events yet"
        description="Create your first hackathon to start collecting applications."
        action={createButton}
      />
    )
  } else if (filtered.length === 0) {
    body = (
      <EmptyState
        icon={Search}
        title="No events match your filters"
        description="Try a different name or status."
        action={
          <Button type="button" variant="outline" onClick={handleClearFilters}>
            Clear filters
          </Button>
        }
      />
    )
  } else {
    body = <EventsTable entries={pageEntries} />
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Events"
        subtitle="Create and manage your company hackathons."
        action={createButton}
      />
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={20} className={styles.searchIcon} aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search event"
            aria-label="Search event"
            className={styles.searchInput}
          />
        </div>
        <Select items={STATUS_OPTIONS} value={status} onValueChange={handleStatusChange}>
          <SelectTrigger className={styles.status} aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={styles.card}>{body}</div>
      {showPagination && (
        <div className={styles.pagination}>
          <Button
            type="button"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentPage === 1}>
            Previous
          </Button>
          <span className={styles.pageLabel}>
            Page {currentPage} of {pageCount}
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={handleNext}
            disabled={currentPage === pageCount}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
