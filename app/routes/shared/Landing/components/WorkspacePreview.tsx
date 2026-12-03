import {
  useCallback,
  useId,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react"
import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react"

import type { MemberRole } from "~/features/people/types"

import { getNextPreviewRole, PREVIEW_TABS, type PreviewRole, type PreviewTab } from "../content"
import styles from "../styles.module.css"

interface WorkspacePreviewProps {
  activeRole: PreviewRole
  onSelectRole: (role: PreviewRole) => void
  onOpenDestination: (path: string, staffRole?: MemberRole) => void
}

/**
 * Checks whether a string is a valid preview role identifier.
 * @param value - Candidate string from a DOM dataset attribute.
 * @return True when the value matches a defined preview role.
 */
function isPreviewRole(value: string | undefined): value is PreviewRole {
  return PREVIEW_TABS.some((tab) => tab.id === value)
}

export default function WorkspacePreview({
  activeRole,
  onSelectRole,
  onOpenDestination,
}: WorkspacePreviewProps) {
  const baseId = useId()
  const tabRefs = useRef<Partial<Record<PreviewRole, HTMLButtonElement | null>>>({})
  const activeTab: PreviewTab = PREVIEW_TABS.find((tab) => tab.id === activeRole) ?? PREVIEW_TABS[0]

  const focusAndSelect = useCallback(
    (nextRole: PreviewRole) => {
      onSelectRole(nextRole)
      tabRefs.current[nextRole]?.focus()
    },
    [onSelectRole],
  )

  const handleTabClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const role = event.currentTarget.dataset.role
      if (isPreviewRole(role)) {
        onSelectRole(role)
      }
    },
    [onSelectRole],
  )

  const handleTabKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault()
        focusAndSelect(getNextPreviewRole(activeRole, 1))
        return
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        focusAndSelect(getNextPreviewRole(activeRole, -1))
        return
      }
      if (event.key === "Home") {
        event.preventDefault()
        focusAndSelect(PREVIEW_TABS[0].id)
        return
      }
      if (event.key === "End") {
        event.preventDefault()
        focusAndSelect(PREVIEW_TABS[PREVIEW_TABS.length - 1].id)
      }
    },
    [activeRole, focusAndSelect],
  )

  const handleOpenActiveDestination = useCallback(() => {
    onOpenDestination(activeTab.targetPath, activeTab.staffRole)
  }, [activeTab.staffRole, activeTab.targetPath, onOpenDestination])

  return (
    <div className={styles.workbench}>
      <div className={styles.workbenchTop}>
        <div className={styles.workbenchLabel}>
          <Sparkles size={15} aria-hidden="true" />
          <span>Interactive role preview</span>
        </div>
        <div className={styles.tabList} role="tablist" aria-label="Preview workspace by role">
          {PREVIEW_TABS.map((tab) => {
            const isSelected = tab.id === activeTab.id
            const tabId = `${baseId}-tab-${tab.id}`
            const panelId = `${baseId}-panel-${tab.id}`
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabRefs.current[tab.id] = node
                }}
                id={tabId}
                type="button"
                role="tab"
                data-role={tab.id}
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                className={isSelected ? styles.tabActive : styles.tab}
                onClick={handleTabClick}
                onKeyDown={handleTabKeyDown}>
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <div
        id={`${baseId}-panel-${activeTab.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeTab.id}`}
        className={styles.workbenchBody}>
        <div className={styles.previewHeader}>
          <div>
            <h2 className={styles.previewTitle}>{activeTab.panelTitle}</h2>
            <p className={styles.previewSubtitle}>{activeTab.subtitle}</p>
          </div>
          <span className={styles.previewBadge}>{activeTab.badge}</span>
        </div>

        <div className={styles.statStrip}>
          {activeTab.summaryStats.map((stat) => (
            <div key={stat.label} className={styles.statBox}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>

        <div className={styles.metricBlock}>
          <h3 className={styles.metricHeading}>{activeTab.progressHeading}</h3>
          <ul className={styles.metricList}>
            {activeTab.metrics.map((metric) => {
              const meterStyle = {
                "--meter-fill": `${metric.fillPercent}%`,
              } as CSSProperties
              return (
                <li key={metric.label} className={styles.metricRow}>
                  <div className={styles.metricMeta}>
                    <span>{metric.label}</span>
                    <span className={styles.metricValue}>{metric.value}</span>
                  </div>
                  <div className={styles.meterTrack} aria-hidden="true">
                    <div className={styles.meterFill} style={meterStyle} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <ul className={styles.checkRowList}>
          {activeTab.checklist.map((entry) => (
            <li key={entry.label} className={styles.checkRow}>
              <span className={styles.checkText}>
                <CheckCircle2 size={15} className={styles.checkIcon} aria-hidden="true" />
                <span>{entry.label}</span>
              </span>
              <span className={styles.checkStatus}>{entry.status}</span>
            </li>
          ))}
        </ul>

        <div className={styles.workbenchFooter}>
          <button
            type="button"
            className={styles.previewAction}
            onClick={handleOpenActiveDestination}>
            <span>{activeTab.actionLabel}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
