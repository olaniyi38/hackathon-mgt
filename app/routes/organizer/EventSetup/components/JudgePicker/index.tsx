import { Plus } from "lucide-react"
import { useCallback } from "react"

import InitialsAvatar from "~/components/Avatar"
import StatusPill from "~/components/StatusPill"
import type { Member, MemberStatus } from "~/features/people/types"
import { Button } from "~/shadcn/ui/button"
import { Checkbox } from "~/shadcn/ui/checkbox"

import styles from "./styles.module.css"

const AVATAR_SIZE = 32
const ICON_SIZE = 16
const EMPTY_MESSAGE = "No judges yet. Invite someone to get started."

const STATUS_PILLS: Record<MemberStatus, { tone: "success" | "warning"; label: string }> = {
  active: { tone: "success", label: "Active" },
  invited: { tone: "warning", label: "Invited" },
}

interface JudgePickerProps {
  judges: Member[]
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  onInviteClick: () => void
}

interface JudgeRowProps {
  judge: Member
  selected: boolean
  onToggle: (id: string, selected: boolean) => void
}

function JudgeRow({ judge, selected, onToggle }: JudgeRowProps) {
  const pill = STATUS_PILLS[judge.status]
  const checkboxId = `judge-${judge.id}`

  const handleCheckedChange = useCallback(
    (checked: boolean) => {
      onToggle(judge.id, checked)
    },
    [judge.id, onToggle],
  )

  return (
    <div className={styles.row}>
      <Checkbox
        id={checkboxId}
        checked={selected}
        onCheckedChange={handleCheckedChange}
        className={styles.checkbox}
        aria-label={`Assign ${judge.name}`}
      />
      <InitialsAvatar name={judge.name} size={AVATAR_SIZE} />
      <label htmlFor={checkboxId} className={styles.name}>
        {judge.name}
      </label>
      <StatusPill tone={pill.tone}>{pill.label}</StatusPill>
    </div>
  )
}

export default function JudgePicker({
  judges,
  selectedIds,
  onSelectionChange,
  onInviteClick,
}: JudgePickerProps) {
  const handleToggle = useCallback(
    (id: string, selected: boolean) => {
      const withoutId = selectedIds.filter((selectedId) => selectedId !== id)
      onSelectionChange(selected ? [...withoutId, id] : withoutId)
    },
    [onSelectionChange, selectedIds],
  )

  return (
    <div className={styles.picker}>
      {judges.length === 0 && <p className={styles.empty}>{EMPTY_MESSAGE}</p>}
      {judges.map((judge) => (
        <JudgeRow
          key={judge.id}
          judge={judge}
          selected={selectedIds.includes(judge.id)}
          onToggle={handleToggle}
        />
      ))}
      <Button type="button" variant="outline" className={styles.invite} onClick={onInviteClick}>
        <Plus size={ICON_SIZE} aria-hidden="true" />
        Invite judge by email
      </Button>
    </div>
  )
}
