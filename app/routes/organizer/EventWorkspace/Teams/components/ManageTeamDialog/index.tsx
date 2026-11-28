import { useState } from "react"
import toast from "react-hot-toast"

import type { Application } from "~/features/applications/types"
import type { HackathonEvent } from "~/features/events/types"
import { getJoinedCount } from "~/features/teams/status"
import type { Team } from "~/features/teams/types"
import { useAddTeamMember, useRemoveTeamMember, useTransferOwnership } from "~/hooks/useTeams"
import { Button } from "~/shadcn/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/shadcn/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "~/shadcn/ui/tooltip"

import styles from "./styles.module.css"

const OWNER_REMOVE_HINT = "Transfer ownership before removing the owner."

interface ManageTeamDialogProps {
  open: boolean
  team: Team | null
  event: HackathonEvent
  applications: Application[]
  onClose: () => void
}

export default function ManageTeamDialog({
  open,
  team,
  event,
  applications,
  onClose,
}: ManageTeamDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const addMember = useAddTeamMember(event.id)
  const removeMember = useRemoveTeamMember(event.id)
  const transfer = useTransferOwnership(event.id)

  const joined = team ? getJoinedCount(team) : 0
  const isFull = joined >= event.maxTeamSize
  const candidates = applications.filter((a) => a.status === "approved" && a.teamId === null)
  const candidateItems = candidates.map((a) => ({ value: a.id, label: a.name }))
  const isBusy = addMember.isPending || removeMember.isPending || transfer.isPending

  const nameOf = (applicationId: string): string => {
    return applications.find((a) => a.id === applicationId)?.name ?? "Participant"
  }

  const handleError = (error: Error) => {
    toast.error(error.message)
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSelectedId(null)
      onClose()
    }
  }

  const handleSelect = (value: string | null) => {
    setSelectedId(value)
  }

  const handleAdd = () => {
    if (!team || !selectedId) {
      return
    }

    const name = nameOf(selectedId)
    addMember.mutate(
      { teamId: team.id, applicationId: selectedId },
      {
        onSuccess: () => {
          toast.success(`${name} added to ${team.name}`)
          setSelectedId(null)
        },
        onError: handleError,
      },
    )
  }

  const handleRemove = (applicationId: string) => {
    if (!team) {
      return
    }

    const name = nameOf(applicationId)
    removeMember.mutate(
      { teamId: team.id, applicationId },
      {
        onSuccess: () => {
          toast.success(`${name} removed from ${team.name}`)
        },
        onError: handleError,
      },
    )
  }

  const handleMakeOwner = (applicationId: string) => {
    if (!team) {
      return
    }

    const name = nameOf(applicationId)
    transfer.mutate(
      { teamId: team.id, applicationId },
      {
        onSuccess: () => {
          toast.success(`${name} is now the team owner`)
        },
        onError: handleError,
      },
    )
  }

  return (
    <Dialog open={open && Boolean(team)} onOpenChange={handleOpenChange}>
      <DialogContent className={styles.content}>
        <div className={styles.header}>
          <DialogTitle className={styles.title}>Manage {team?.name}</DialogTitle>
          <DialogDescription className={styles.description}>
            Add participants, remove members or transfer ownership.
          </DialogDescription>
        </div>
        <div className={styles.body}>
          <ul className={styles.members}>
            {team?.members.map((member) => {
              const isOwner = member.role === "owner"
              const ownerLocked = isOwner && team.members.length > 1
              const removeButton = (
                <Button
                  type="button"
                  variant="outline"
                  className={styles.action}
                  disabled={isBusy || ownerLocked}
                  onClick={() => handleRemove(member.applicationId)}>
                  Remove
                </Button>
              )

              return (
                <li key={member.applicationId} className={styles.member}>
                  <div className={styles.memberText}>
                    <p className={styles.memberName}>{nameOf(member.applicationId)}</p>
                    <p className={styles.memberRole}>{isOwner ? "Team owner" : "Member"}</p>
                  </div>
                  {!isOwner && member.status === "joined" && (
                    <Button
                      type="button"
                      variant="outline"
                      className={styles.action}
                      disabled={isBusy}
                      onClick={() => handleMakeOwner(member.applicationId)}>
                      Make owner
                    </Button>
                  )}
                  {ownerLocked ? (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger
                          render={<span className={styles.tip}>{removeButton}</span>}
                        />
                        <TooltipContent>{OWNER_REMOVE_HINT}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ) : (
                    removeButton
                  )}
                </li>
              )
            })}
          </ul>
          <div className={styles.add}>
            <label className={styles.label} htmlFor="add-participant">
              Add participant
            </label>
            <div className={styles.addRow}>
              <Select
                items={candidateItems}
                value={selectedId}
                onValueChange={handleSelect}
                disabled={isFull || candidates.length === 0}>
                <SelectTrigger id="add-participant" className={styles.select}>
                  <SelectValue placeholder="Select an approved applicant" />
                </SelectTrigger>
                <SelectContent>
                  {candidateItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                className={styles.addButton}
                disabled={isFull || !selectedId || isBusy}
                onClick={handleAdd}>
                Add
              </Button>
            </div>
            {isFull && <p className={styles.helper}>Team is full ({event.maxTeamSize} members)</p>}
            {!isFull && candidates.length === 0 && (
              <p className={styles.helper}>No approved applicants without a team.</p>
            )}
          </div>
        </div>
        <div className={styles.footer}>
          <Button type="button" variant="outline" className={styles.action} onClick={onClose}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
