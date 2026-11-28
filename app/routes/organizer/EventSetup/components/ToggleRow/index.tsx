import { Switch } from "~/shadcn/ui/switch"

import styles from "./styles.module.css"

interface ToggleRowProps {
  id: string
  label: string
  helper?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export default function ToggleRow({ id, label, helper, checked, onCheckedChange }: ToggleRowProps) {
  const helperId = `${id}-helper`

  return (
    <div className={styles.row}>
      <div className={styles.text}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {helper && (
          <p id={helperId} className={styles.helper}>
            {helper}
          </p>
        )}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={styles.switch}
        aria-describedby={helper ? helperId : undefined}
      />
    </div>
  )
}
