import { ChevronRight } from "lucide-react"
import type { MouseEvent } from "react"

import StatusPill, { type StatusPillTone } from "~/components/StatusPill"
import {
  APPLICATION_STATUS_LABELS,
  ELIGIBILITY_LABELS,
  type Application,
  type ApplicationStatus,
  type EligibilityResult,
} from "~/features/applications/types"
import { getEligibility } from "~/features/applications/eligibility"
import { formatApplied } from "../../display"
import { Checkbox } from "~/shadcn/ui/checkbox"

import styles from "./styles.module.css"

const NO_TEAM_LABEL = "No team"
const CHEVRON_SIZE = 18

const ELIGIBILITY_TONES: Record<EligibilityResult, StatusPillTone> = {
  meets: "success",
  needs_review: "warning",
}

const STATUS_TONES: Record<ApplicationStatus, StatusPillTone> = {
  pending: "warning",
  approved: "success",
  rejected: "neutral",
  withdrawn: "neutral",
}

interface ApplicantsTableProps {
  applications: Application[]
  teamNames: Record<string, string>
  selectedIds: string[]
  onToggleOne: (id: string) => void
  onTogglePage: () => void
  onOpen: (id: string) => void
}

export default function ApplicantsTable({
  applications,
  teamNames,
  selectedIds,
  onToggleOne,
  onTogglePage,
  onOpen,
}: ApplicantsTableProps) {
  const selectable = applications.filter(({ status }) => status !== "withdrawn")
  const allSelected =
    selectable.length > 0 && selectable.every(({ id }) => selectedIds.includes(id))
  const someSelected = !allSelected && selectable.some(({ id }) => selectedIds.includes(id))

  const stop = (event: MouseEvent) => {
    event.stopPropagation()
  }

  return (
    <>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.checkCell}>
              <Checkbox
                checked={allSelected}
                disabled={selectable.length === 0}
                indeterminate={someSelected}
                onCheckedChange={onTogglePage}
                aria-label="Select all applicants on this page"
              />
            </th>
            <th>Applicant</th>
            <th>Applied</th>
            <th>Eligibility</th>
            <th>Status</th>
            <th>Team</th>
            <th className={styles.chevronCell} />
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const eligibility = getEligibility(application)
            const teamName = application.teamId ? teamNames[application.teamId] : undefined

            return (
              <tr
                key={application.id}
                className={styles.row}
                onClick={() => onOpen(application.id)}>
                <td className={styles.checkCell} onClick={stop}>
                  <Checkbox
                    checked={selectedIds.includes(application.id)}
                    disabled={application.status === "withdrawn"}
                    onCheckedChange={() => onToggleOne(application.id)}
                    aria-label={`Select ${application.name}`}
                  />
                </td>
                <td>
                  <button type="button" className={styles.person}>
                    <span className={styles.name}>{application.name}</span>
                    <span className={styles.email}>{application.email}</span>
                  </button>
                </td>
                <td className={styles.applied}>{formatApplied(application.appliedAt)}</td>
                <td>
                  <StatusPill tone={ELIGIBILITY_TONES[eligibility]}>
                    {ELIGIBILITY_LABELS[eligibility]}
                  </StatusPill>
                </td>
                <td>
                  <StatusPill tone={STATUS_TONES[application.status]}>
                    {APPLICATION_STATUS_LABELS[application.status]}
                  </StatusPill>
                </td>
                <td className={styles.team}>{teamName ?? NO_TEAM_LABEL}</td>
                <td className={styles.chevronCell}>
                  <ChevronRight size={CHEVRON_SIZE} aria-hidden="true" />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <ul className={styles.cards}>
        {applications.map((application) => {
          const eligibility = getEligibility(application)
          const teamName = application.teamId ? teamNames[application.teamId] : undefined

          return (
            <li key={application.id}>
              <button type="button" className={styles.card} onClick={() => onOpen(application.id)}>
                <span className={styles.name}>{application.name}</span>
                <span className={styles.email}>{application.email}</span>
                <span className={styles.cardPills}>
                  <StatusPill tone={ELIGIBILITY_TONES[eligibility]}>
                    {ELIGIBILITY_LABELS[eligibility]}
                  </StatusPill>
                  <StatusPill tone={STATUS_TONES[application.status]}>
                    {APPLICATION_STATUS_LABELS[application.status]}
                  </StatusPill>
                </span>
                <span className={styles.email}>
                  Applied {formatApplied(application.appliedAt)} · {teamName ?? NO_TEAM_LABEL}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
