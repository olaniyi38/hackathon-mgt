import { Inbox, Search } from "lucide-react"
import { useCallback, useMemo, useState, type ChangeEvent } from "react"
import toast from "react-hot-toast"
import { useSearchParams } from "react-router"

import EmptyState from "~/components/EmptyState"
import QueryError from "~/components/QueryError"
import { useApplicationsQuery, useDecideApplications } from "~/hooks/useApplications"
import { useTeamsQuery } from "~/hooks/useTeams"
import { Button } from "~/shadcn/ui/button"
import { Input } from "~/shadcn/ui/input"
import { Skeleton } from "~/shadcn/ui/skeleton"

import { useWorkspaceEvent } from "../context"
import ApplicantSheet from "./components/ApplicantSheet"
import ApplicantsTable from "./components/ApplicantsTable"
import BulkActionBar from "./components/BulkActionBar"
import RejectDialog from "./components/RejectDialog"
import {
  APPLICANTS_PAGE_SIZE,
  filterApplications,
  paginate,
  parseStatusFilter,
  STATUS_FILTER_ALL,
  type ApplicantStatusFilter,
} from "./filtering"
import styles from "./styles.module.css"

const SEARCH_PARAM = "q"
const STATUS_PARAM = "status"
const PAGE_PARAM = "page"
const APPLICANT_PARAM = "applicant"
const SKELETON_KEYS = ["row-1", "row-2", "row-3", "row-4", "row-5"]

const STATUS_SEGMENTS: { value: ApplicantStatusFilter; label: string }[] = [
  { value: STATUS_FILTER_ALL, label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
]

export default function Applicants() {
  const { event } = useWorkspaceEvent()
  const [searchParams, setSearchParams] = useSearchParams()
  const applicationsQuery = useApplicationsQuery(event.id)
  const teamsQuery = useTeamsQuery(event.id)
  const decide = useDecideApplications(event.id)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkRejectOpen, setBulkRejectOpen] = useState(false)

  const search = searchParams.get(SEARCH_PARAM) ?? ""
  const status = parseStatusFilter(searchParams.get(STATUS_PARAM))
  const requestedPage = Number(searchParams.get(PAGE_PARAM)) || 1
  const openApplicantId = searchParams.get(APPLICANT_PARAM)

  const allApplications = useMemo(() => applicationsQuery.data ?? [], [applicationsQuery.data])
  const filtered = useMemo(
    () => filterApplications(allApplications, { search, status }),
    [allApplications, search, status],
  )
  const page = paginate(filtered, requestedPage, APPLICANTS_PAGE_SIZE)
  const hasFilters = Boolean(search) || status !== STATUS_FILTER_ALL
  const showFooter = filtered.length > 0

  const teamNames = useMemo(() => {
    const names: Record<string, string> = {}
    ;(teamsQuery.data ?? []).forEach((team) => {
      names[team.id] = team.name
    })
    return names
  }, [teamsQuery.data])

  const selectedApplications = allApplications.filter((a) => selectedIds.includes(a.id))
  const openApplication = allApplications.find((a) => a.id === openApplicantId) ?? null

  const updateParams = useCallback(
    (changes: Record<string, string>, resetPage: boolean) => {
      const next = new URLSearchParams(searchParams)

      Object.entries(changes).forEach(([name, value]) => {
        if (value) {
          next.set(name, value)
        } else {
          next.delete(name)
        }
      })

      if (resetPage) {
        next.delete(PAGE_PARAM)
      }

      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  const handleSearchChange = (changeEvent: ChangeEvent<HTMLInputElement>) => {
    updateParams({ [SEARCH_PARAM]: changeEvent.target.value }, true)
  }

  const handleStatusSelect = (value: ApplicantStatusFilter) => {
    updateParams({ [STATUS_PARAM]: value === STATUS_FILTER_ALL ? "" : value }, true)
  }

  const handleClearFilters = () => {
    updateParams({ [SEARCH_PARAM]: "", [STATUS_PARAM]: "" }, true)
  }

  const handlePageChange = (nextPage: number) => {
    updateParams({ [PAGE_PARAM]: nextPage === 1 ? "" : String(nextPage) }, false)
  }

  const handleOpen = (id: string) => {
    updateParams({ [APPLICANT_PARAM]: id }, false)
  }

  const handleCloseSheet = () => {
    updateParams({ [APPLICANT_PARAM]: "" }, false)
  }

  const handleToggleOne = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    )
  }

  const handleTogglePage = () => {
    const pageIds = page.items.filter(({ status }) => status !== "withdrawn").map(({ id }) => id)
    const allOnPage = pageIds.every((id) => selectedIds.includes(id))

    setSelectedIds((current) =>
      allOnPage
        ? current.filter((id) => !pageIds.includes(id))
        : [...new Set([...current, ...pageIds])],
    )
  }

  const handleClearSelection = () => {
    setSelectedIds([])
  }

  const handleBulkApprove = () => {
    const count = selectedIds.length

    decide.mutate(
      { ids: selectedIds, decision: "approved", reason: null },
      {
        onSuccess: () => {
          toast.success(`${count} ${count === 1 ? "application" : "applications"} approved`)
          setSelectedIds([])
        },
        onError: (error: Error) => {
          toast.error(error.message)
        },
      },
    )
  }

  const handleBulkReject = () => {
    setBulkRejectOpen(true)
  }

  const handleBulkRejectDone = () => {
    setBulkRejectOpen(false)
    setSelectedIds([])
  }

  const handleBulkRejectCancel = () => {
    setBulkRejectOpen(false)
  }

  const handleRetry = () => {
    applicationsQuery.refetch()
  }

  let body
  if (applicationsQuery.isPending) {
    body = (
      <div className={styles.skeletons}>
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className={styles.skeletonRow} />
        ))}
      </div>
    )
  } else if (applicationsQuery.isError) {
    body = <QueryError message="We couldn't load the applicants." onRetry={handleRetry} />
  } else if (allApplications.length === 0) {
    body = (
      <EmptyState
        icon={Inbox}
        title="No applications yet"
        description="Share your event page to start receiving applications."
      />
    )
  } else if (filtered.length === 0) {
    body = (
      <EmptyState
        icon={Search}
        title="No applicants match your filters"
        description="Try a different name, email or status."
        action={
          <Button type="button" variant="outline" onClick={handleClearFilters}>
            Clear filters
          </Button>
        }
      />
    )
  } else {
    body = (
      <ApplicantsTable
        applications={page.items}
        teamNames={teamNames}
        selectedIds={selectedIds}
        onToggleOne={handleToggleOne}
        onTogglePage={handleTogglePage}
        onOpen={handleOpen}
      />
    )
  }

  const toolbar =
    selectedIds.length > 0 ? (
      <BulkActionBar
        selectedCount={selectedIds.length}
        isBusy={decide.isPending}
        onApprove={handleBulkApprove}
        onReject={handleBulkReject}
        onClear={handleClearSelection}
      />
    ) : (
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={20} className={styles.searchIcon} aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search name or email"
            aria-label="Search name or email"
            className={styles.searchInput}
          />
        </div>
        <div className={styles.segments} role="group" aria-label="Filter by status">
          {STATUS_SEGMENTS.map((segment) => {
            const isActive = segment.value === status
            const className = isActive ? `${styles.segment} ${styles.active}` : styles.segment

            return (
              <button
                key={segment.value}
                type="button"
                className={className}
                aria-pressed={isActive}
                onClick={() => handleStatusSelect(segment.value)}>
                {segment.label}
              </button>
            )
          })}
        </div>
      </div>
    )

  return (
    <div className={styles.page}>
      {toolbar}
      <div className={styles.card}>{body}</div>
      {showFooter && (
        <div className={styles.footer}>
          <span className={styles.showing}>
            Showing {page.from}–{page.to} of {page.total} applicants
            {hasFilters ? " (filtered)" : ""}
          </span>
          <div className={styles.pager}>
            <Button
              type="button"
              variant="outline"
              className={styles.pageButton}
              disabled={page.page <= 1}
              onClick={() => handlePageChange(page.page - 1)}>
              Previous
            </Button>
            <span className={styles.pageLabel}>
              Page {page.page} of {page.pageCount}
            </span>
            <Button
              type="button"
              variant="outline"
              className={styles.pageButton}
              disabled={page.page >= page.pageCount}
              onClick={() => handlePageChange(page.page + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
      <ApplicantSheet
        application={openApplication}
        teamName={openApplication?.teamId ? teamNames[openApplication.teamId] : undefined}
        eventId={event.id}
        onClose={handleCloseSheet}
      />
      <RejectDialog
        open={bulkRejectOpen}
        eventId={event.id}
        applications={selectedApplications}
        onDone={handleBulkRejectDone}
        onCancel={handleBulkRejectCancel}
      />
    </div>
  )
}
