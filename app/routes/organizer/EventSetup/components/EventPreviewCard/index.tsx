import StatusPill from "~/components/StatusPill"
import {
  EVENT_FORMAT_LABELS,
  formatLongDate,
  formatShortDate,
  formatShortEventDates,
} from "~/features/events/format"
import type { HackathonEvent } from "~/features/events/types"
import type { Company } from "~/services/mockStore/types"
import { isHexColor } from "~/util/branding"

import styles from "./styles.module.css"

export type PreviewVariant = "draft" | "published"

const UNTITLED_EVENT = "Untitled event"
const EMPTY_DESCRIPTION = "Your event description will appear here."
const FALLBACK_COMPANY_NAME = "Your company"
const FALLBACK_BAR_COLOR = "var(--blue-600)"

interface EventPreviewCardProps {
  event: HackathonEvent
  company: Company | undefined
  variant: PreviewVariant
}

export default function EventPreviewCard({ event, company, variant }: EventPreviewCardProps) {
  const companyName = company?.name ?? FALLBACK_COMPANY_NAME
  const companyInitial = companyName.trim().charAt(0).toUpperCase()
  const barColor = isHexColor(event.brandColor) ? event.brandColor : FALLBACK_BAR_COLOR
  const title = event.name.trim() || UNTITLED_EVENT
  const description = event.description.trim() || EMPTY_DESCRIPTION
  const isDraft = variant === "draft"
  const pillTone = isDraft ? "info" : "success"
  const pillLabel = isDraft ? "Applications open" : "Published"

  return (
    <article className={styles.card}>
      <div className={styles.bar} style={{ backgroundColor: barColor }} />
      <div className={styles.body}>
        {isDraft && (
          <div className={styles.brand}>
            {event.logoDataUrl ? (
              <img src={event.logoDataUrl} alt="" className={styles.logo} />
            ) : (
              <span className={styles.logoFallback}>{companyInitial}</span>
            )}
            <span className={styles.companyName}>{companyName}</span>
          </div>
        )}
        <div className={styles.pillRow}>
          <StatusPill tone={pillTone}>{pillLabel}</StatusPill>
        </div>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
        {isDraft && (
          <div className={styles.apply} aria-hidden="true">
            Apply to participate
          </div>
        )}
      </div>
      {isDraft ? (
        <dl className={styles.footer}>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Starts</dt>
            <dd className={styles.factValue}>{formatLongDate(event.startDate)}</dd>
          </div>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Format</dt>
            <dd className={styles.factValue}>{EVENT_FORMAT_LABELS[event.format]}</dd>
          </div>
        </dl>
      ) : (
        <dl className={styles.dates}>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Event dates</dt>
            <dd className={styles.factValue}>{formatShortEventDates(event)}</dd>
          </div>
          <div className={styles.fact}>
            <dt className={styles.factLabel}>Apply by</dt>
            <dd className={styles.factValue}>{formatShortDate(event.deadlines.applications)}</dd>
          </div>
        </dl>
      )}
    </article>
  )
}
