import { ExternalLink } from "lucide-react"

import type { SubmissionLinks } from "~/features/submissions/types"

import styles from "./styles.module.css"

const LINK_ICON_SIZE = 14
const NO_LINKS = "No links provided"

const LINK_LABELS: { key: keyof SubmissionLinks; label: string }[] = [
  { key: "demo", label: "Live demo" },
  { key: "repository", label: "Repository" },
  { key: "video", label: "Demo video" },
  { key: "extraFile", label: "Extra file" },
]

/**
 * Shortens a URL for display.
 * @param url - Full URL.
 * @return The URL without protocol and trailing slash.
 */
function formatLinkText(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

/**
 * Builds a safe absolute href for a stored link.
 * @param url - Stored link text.
 * @return The URL with a protocol.
 */
function toHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `https://${url}`
}

interface ProjectLinksProps {
  links: SubmissionLinks
}

export default function ProjectLinks({ links }: ProjectLinksProps) {
  const filled = LINK_LABELS.filter((item) => links[item.key])

  if (filled.length === 0) {
    return <p className={styles.empty}>{NO_LINKS}</p>
  }

  return (
    <ul className={styles.links}>
      {filled.map((item) => {
        const url = links[item.key] ?? ""

        return (
          <li key={item.key}>
            <a href={toHref(url)} target="_blank" rel="noreferrer" className={styles.linkTile}>
              <span className={styles.linkLabel}>
                {item.label}
                <ExternalLink size={LINK_ICON_SIZE} aria-hidden="true" />
              </span>
              <span className={styles.linkUrl}>{formatLinkText(url)}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
