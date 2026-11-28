import { Fragment, useState, type ReactNode } from "react"
import { ChevronDown, ChevronRight, CircleHelp, Menu } from "lucide-react"
import { useMatches } from "react-router"

import InitialsAvatar from "~/components/Avatar"
import { useSession } from "~/context/SessionContext"
import { ROLE_LABELS, type MemberRole } from "~/features/people/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shadcn/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "~/shadcn/ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "~/shadcn/ui/tooltip"

import AccountMenu from "../AccountMenu"
import Sidebar from "../Sidebar"
import type { CrumbResolver, RouteHandle } from "../../navigation"
import styles from "./styles.module.css"

const HEADER_AVATAR_SIZE = 32
const BRAND_NAME = "Identiko"
const CRUMB_SEPARATOR = " / "

const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as MemberRole[]).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}))

/**
 * Resolves a route's crumb to display text.
 * @param crumb - A string or a function of the route params.
 * @param params - Route params.
 * @return The crumb text.
 */
function resolveCrumb(crumb: CrumbResolver, params: Record<string, string | undefined>): string {
  return typeof crumb === "function" ? crumb(params) : crumb
}

/**
 * Collects crumb text from every matched route that defines one.
 * @param matches - Matches from `useMatches`.
 * @return Crumb nodes in route order.
 */
function collectCrumbs(matches: ReturnType<typeof useMatches>): ReactNode[] {
  const labels: ReactNode[] = []

  matches.forEach((match) => {
    const handle = match.handle as RouteHandle | undefined

    if (handle?.crumb) {
      labels.push(resolveCrumb(handle.crumb, match.params))
    }

    if (handle?.CrumbElement) {
      const CrumbElement = handle.CrumbElement
      labels.push(<CrumbElement eventId={match.params.eventId} />)
    }
  })

  return labels
}

export default function Header() {
  const session = useSession()
  const matches = useMatches()
  const [menuOpen, setMenuOpen] = useState(false)
  const crumbs = collectCrumbs(matches)
  const userName = session.currentUser?.name ?? ""

  const handleOpenMenu = () => {
    setMenuOpen(true)
  }

  const handleCloseMenu = () => {
    setMenuOpen(false)
  }

  const handleRoleChange = (value: MemberRole | null) => {
    if (value) {
      session.setRole(value)
    }
  }

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Open navigation"
          onClick={handleOpenMenu}>
          <Menu size={22} aria-hidden="true" />
        </button>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <span className={styles.brand}>{BRAND_NAME}</span>
          <ChevronRight size={16} className={styles.chevron} aria-hidden="true" />
          <span className={styles.crumbs}>
            {crumbs.map((crumb, index) => (
              <Fragment key={index}>
                {index > 0 && CRUMB_SEPARATOR}
                {crumb}
              </Fragment>
            ))}
          </span>
        </nav>
      </div>
      <div className={styles.right}>
        <Select items={ROLE_OPTIONS} value={session.role} onValueChange={handleRoleChange}>
          <SelectTrigger className={styles.roleSelect} aria-label="Switch role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              render={
                <button type="button" className={styles.helpButton} aria-label="Help">
                  <CircleHelp size={20} aria-hidden="true" />
                </button>
              }
            />
            <TooltipContent>Help</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <span className={styles.divider} aria-hidden="true" />
        <AccountMenu
          trigger={
            <button type="button" className={styles.accountButton} aria-label="Account menu">
              <InitialsAvatar name={userName} size={HEADER_AVATAR_SIZE} />
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          }
        />
      </div>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" showCloseButton={false} className={styles.sheet}>
          <SheetTitle className={styles.srOnly}>Navigation</SheetTitle>
          <SheetDescription className={styles.srOnly}>Main navigation menu</SheetDescription>
          <Sidebar onNavigate={handleCloseMenu} />
        </SheetContent>
      </Sheet>
    </header>
  )
}
