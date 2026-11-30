import type { ComponentType } from "react"
import {
  Building,
  CalendarDays,
  ClipboardList,
  LayoutGrid,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { MemberRole } from "~/features/people/types"

export interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
}

export const NAVIGATION_BY_ROLE: Record<MemberRole, NavigationItem[]> = {
  admin: [
    { label: "Dashboard", path: "/dashboard", icon: LayoutGrid },
    { label: "Events", path: "/events", icon: CalendarDays },
    { label: "Company settings", path: "/company-settings", icon: Building },
    { label: "Organizer access", path: "/organizer-access", icon: Users },
  ],
  organizer: [
    { label: "Dashboard", path: "/dashboard", icon: LayoutGrid },
    { label: "Events", path: "/events", icon: CalendarDays },
  ],
  judge: [{ label: "My assignments", path: "/assignments", icon: ClipboardList }],
}

export type CrumbResolver = string | ((params: Record<string, string | undefined>) => string)

export interface CrumbElementProps {
  eventId: string | undefined
}

export interface RouteHandle {
  crumb?: CrumbResolver
  /** Dynamic crumb rendered after the text crumbs, e.g. the event name. */
  CrumbElement?: ComponentType<CrumbElementProps>
}

/**
 * Tells whether a nav item should show as active for the current URL.
 * @param pathname - Current location pathname.
 * @param itemPath - Navigation item path.
 * @return True when the pathname is the item path or lives beneath it.
 */
export function isNavigationItemActive(pathname: string, itemPath: string): boolean {
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`)
}
