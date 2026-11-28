import { TriangleAlert } from "lucide-react"

import { Button } from "~/shadcn/ui/button"

import styles from "./styles.module.css"

const ERROR_ICON_SIZE = 20

interface QueryErrorProps {
  message: string
  onRetry: () => void
}

export default function QueryError({ message, onRetry }: QueryErrorProps) {
  return (
    <div className={styles.error} role="alert">
      <TriangleAlert size={ERROR_ICON_SIZE} className={styles.icon} aria-hidden="true" />
      <p className={styles.message}>{message}</p>
      <Button type="button" variant="outline" onClick={onRetry} className={styles.retry}>
        Retry
      </Button>
    </div>
  )
}
