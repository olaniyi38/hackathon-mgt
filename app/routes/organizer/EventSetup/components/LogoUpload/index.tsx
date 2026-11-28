import { Upload } from "lucide-react"
import { useCallback, useRef } from "react"
import toast from "react-hot-toast"

import {
  LOGO_ACCEPTED_TYPES,
  LOGO_READ_MESSAGE,
  readFileAsDataUrl,
  validateLogoFile,
} from "~/util/branding"

import styles from "./styles.module.css"

const ACCEPT_ATTRIBUTE = LOGO_ACCEPTED_TYPES.join(",")

interface LogoUploadProps {
  id: string
  value: string | null
  onChange: (dataUrl: string | null) => void
}

export default function LogoUpload({ id, value, onChange }: LogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChoose = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ""

      if (!file) {
        return
      }

      const message = validateLogoFile(file)

      if (message) {
        toast.error(message)
        return
      }

      readFileAsDataUrl(file)
        .then((dataUrl) => {
          onChange(dataUrl)
        })
        .catch(() => {
          toast.error(LOGO_READ_MESSAGE)
        })
    },
    [onChange],
  )

  const handleRemove = useCallback(() => {
    onChange(null)
  }, [onChange])

  return (
    <div className={styles.root}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className={styles.fileInput}
        onChange={handleFileChange}
      />
      {value ? (
        <div className={styles.filled}>
          <img src={value} alt="Logo preview" className={styles.thumbnail} />
          <div className={styles.links}>
            <button type="button" className={styles.link} onClick={handleChoose}>
              Replace
            </button>
            <button type="button" className={styles.link} onClick={handleRemove}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={styles.tile} onClick={handleChoose}>
          <Upload size={16} aria-hidden="true" />
          <span className={styles.tileText}>Upload logo</span>
        </button>
      )}
    </div>
  )
}
