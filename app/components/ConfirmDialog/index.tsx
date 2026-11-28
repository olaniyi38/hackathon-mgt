import { Trash2, X } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "~/shadcn/ui/alert-dialog"
import { Button } from "~/shadcn/ui/button"

import styles from "./styles.module.css"

const DANGER_ICON_SIZE = 20
const CLOSE_ICON_SIZE = 18

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  tone: "danger"
  pending: boolean
  onConfirm: () => void
}

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pending,
  onConfirm,
}: ConfirmDialogProps) {
  const handleClose = () => {
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className={styles.content}>
        <div className={styles.header}>
          <AlertDialogTitle className={styles.title}>{title}</AlertDialogTitle>
          <button type="button" className={styles.close} aria-label="Close" onClick={handleClose}>
            <X size={CLOSE_ICON_SIZE} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.body}>
          <span className={styles.iconCircle}>
            <Trash2 size={DANGER_ICON_SIZE} aria-hidden="true" />
          </span>
          <AlertDialogDescription className={styles.description}>
            {description}
          </AlertDialogDescription>
        </div>
        <div className={styles.footer}>
          <AlertDialogCancel className={styles.cancel} disabled={pending}>
            Cancel
          </AlertDialogCancel>
          <Button type="button" className={styles.confirm} disabled={pending} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
