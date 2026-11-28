import { Copy, Link as LinkIcon } from "lucide-react"
import { useCallback } from "react"
import toast from "react-hot-toast"

import { getPublicEventUrl, PUBLIC_URL_PROTOCOL } from "~/features/events/publicUrl"
import type { HackathonEvent } from "~/features/events/types"
import { useCompanyQuery } from "~/hooks/useCompany"

import styles from "./styles.module.css"

const ICON_SIZE = 16
const COPY_SUCCESS_MESSAGE = "Link copied"
const COPY_ERROR_MESSAGE = "Couldn't copy the link. Copy it manually."

interface EventLinkCardProps {
  event: HackathonEvent
}

export default function EventLinkCard({ event }: EventLinkCardProps) {
  const companyQuery = useCompanyQuery()
  const company = companyQuery.data
  const address = company ? getPublicEventUrl(company, event) : ""

  const handleCopy = useCallback(() => {
    const link = `${PUBLIC_URL_PROTOCOL}${address}`

    navigator.clipboard
      .writeText(link)
      .then(() => {
        toast.success(COPY_SUCCESS_MESSAGE)
      })
      .catch(() => {
        toast.error(COPY_ERROR_MESSAGE)
      })
  }, [address])

  return (
    <section className={styles.card} aria-labelledby="event-page-title">
      <h2 id="event-page-title" className={styles.title}>
        Event page
      </h2>
      <p className={styles.subtitle}>Share this link with participants.</p>
      <div className={styles.box}>
        <p className={styles.address}>
          <LinkIcon size={ICON_SIZE} aria-hidden="true" />
          <span className={styles.addressText}>{address}</span>
        </p>
        <button type="button" className={styles.copy} disabled={!address} onClick={handleCopy}>
          <Copy size={ICON_SIZE} aria-hidden="true" />
          Copy link
        </button>
      </div>
    </section>
  )
}
