import type { ReactElement } from "react"
import { useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import { useNavigate } from "react-router"

import { useSession } from "~/context/SessionContext"
import { getRoleHomePath } from "~/features/people/permissions"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/shadcn/ui/dropdown-menu"
import { resetStore } from "~/services/mockStore/store"

import styles from "./styles.module.css"

const RESET_SUCCESS_MESSAGE = "Demo data reset"

interface AccountMenuProps {
  trigger: ReactElement
  side?: "top" | "bottom"
}

export default function AccountMenu({ trigger, side = "bottom" }: AccountMenuProps) {
  const session = useSession()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const userName = session.currentUser?.name ?? ""
  const userEmail = session.currentUser?.email ?? ""

  const handleReset = () => {
    resetStore()
    queryClient.resetQueries()
    toast.success(RESET_SUCCESS_MESSAGE)
    navigate(getRoleHomePath(session.role))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" side={side} className={styles.content}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className={styles.identity}>
            <span className={styles.name}>{userName}</span>
            <span className={styles.email}>{userEmail}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleReset}>Reset demo data</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
