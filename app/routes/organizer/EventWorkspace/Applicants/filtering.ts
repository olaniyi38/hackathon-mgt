import type { Application, ApplicationStatus } from "~/features/applications/types"

export const APPLICANTS_PAGE_SIZE = 10
export const STATUS_FILTER_ALL = "all"

export type ApplicantStatusFilter = ApplicationStatus | typeof STATUS_FILTER_ALL

export interface ApplicantFilters {
  search: string
  status: ApplicantStatusFilter
}

export interface Page<T> {
  items: T[]
  page: number
  pageCount: number
  total: number
  /** 1-based index of the first item on the page, 0 when empty. */
  from: number
  /** 1-based index of the last item on the page, 0 when empty. */
  to: number
}

/**
 * Reads a status filter from a URL value, ignoring unknown values.
 * @param raw - Raw `status` query value.
 * @return A valid filter, defaulting to "all".
 */
export function parseStatusFilter(raw: string | null): ApplicantStatusFilter {
  const known = raw === "pending" || raw === "approved" || raw === "rejected" || raw === "withdrawn"
  return known ? raw : STATUS_FILTER_ALL
}

/**
 * Filters applications by name or email and by status.
 * @param applications - Applications to filter.
 * @param filters - Search text (case-insensitive) and status.
 * @return The matching applications in their original order.
 */
export function filterApplications(
  applications: Application[],
  filters: ApplicantFilters,
): Application[] {
  const needle = filters.search.trim().toLowerCase()

  return applications.filter((application) => {
    const matchesText =
      !needle ||
      application.name.toLowerCase().includes(needle) ||
      application.email.toLowerCase().includes(needle)
    const matchesStatus =
      filters.status === STATUS_FILTER_ALL || application.status === filters.status
    return matchesText && matchesStatus
  })
}

/**
 * Slices one page out of a list, clamping the page into range.
 * @param items - All items.
 * @param page - Requested 1-based page.
 * @param pageSize - Items per page.
 * @return The page items with paging metadata.
 */
export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(1, page), pageCount)
  const start = (current - 1) * pageSize
  const pageItems = items.slice(start, start + pageSize)
  const from = pageItems.length === 0 ? 0 : start + 1
  const to = pageItems.length === 0 ? 0 : start + pageItems.length

  return { items: pageItems, page: current, pageCount, total: items.length, from, to }
}
