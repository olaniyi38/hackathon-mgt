import { Button } from "~/shadcn/ui/button"

import styles from "./styles.module.css"

interface BulkActionBarProps {
  selectedCount: number
  isBusy: boolean
  onApprove: () => void
  onReject: () => void
  onClear: () => void
}

export default function BulkActionBar({
  selectedCount,
  isBusy,
  onApprove,
  onReject,
  onClear,
}: BulkActionBarProps) {
  return (
    <div className={styles.bar} role="region" aria-label="Bulk actions">
      <span className={styles.count}>{selectedCount} selected</span>
      <div className={styles.actions}>
        <Button type="button" className={styles.approve} disabled={isBusy} onClick={onApprove}>
          Approve
        </Button>
        <Button type="button" variant="outline" disabled={isBusy} onClick={onReject}>
          Reject
        </Button>
        <Button type="button" variant="ghost" onClick={onClear}>
          Clear
        </Button>
      </div>
    </div>
  )
}
