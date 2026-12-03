import { useCallback, useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link, Navigate, Outlet, useLocation, useMatch, useNavigate } from "react-router"

import QueryError from "~/components/QueryError"
import { participantKeys, participantPaths } from "~/features/participant/routes"
import { subscribeToStoreChanges } from "~/services/mockStore/store"
import { listParticipantNotifications } from "~/services/participant/notifications"
import {
  getParticipantSession,
  getParticipantSessionFromStore,
  loadParticipantEventName,
  signOutParticipant,
} from "~/services/participant/shared"
import { Button } from "~/shadcn/ui/button"
import styles from "./styles.module.css"

export default function ParticipantLayout() {
  const client = useQueryClient()
  const navigate = useNavigate()
  const match = useMatch("/participant/events/:eventId/*")
  const eventId = match?.params.eventId ?? ""
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const eventCode = params.get("code") ?? ""
  const eventInvite = params.get("invite") ?? ""
  const replaceSession = useCallback(
    (account: Awaited<ReturnType<typeof getParticipantSession>>) => {
      client.cancelQueries({ queryKey: participantKeys.all })
      client.removeQueries({
        queryKey: participantKeys.all,
        predicate: ({ queryKey }) => queryKey[1] !== "session",
      })
      client.setQueryData(participantKeys.session, account)
    },
    [client],
  )
  useEffect(
    () =>
      subscribeToStoreChanges((state) => {
        const account = getParticipantSessionFromStore(state)
        const previous = client.getQueryData<Awaited<ReturnType<typeof getParticipantSession>>>(
          participantKeys.session,
        )
        if (previous?.id !== account?.id || previous === undefined) {
          replaceSession(account)
          return
        }
        if (account) {
          client.setQueryData(participantKeys.session, account)
          client.invalidateQueries({
            queryKey: participantKeys.all,
            predicate: ({ queryKey }) => queryKey[1] !== "session",
          })
        }
      }),
    [client, replaceSession],
  )
  const session = useQuery({ queryKey: participantKeys.session, queryFn: getParticipantSession })
  const inbox = useQuery({
    queryKey: participantKeys.notifications,
    queryFn: listParticipantNotifications,
    enabled: Boolean(session.data),
  })
  const eventName = useQuery({
    queryKey: [...participantKeys.eventHeader(eventId), eventCode, eventInvite],
    queryFn: () => loadParticipantEventName(eventId, eventCode, eventInvite),
    enabled: Boolean(session.data && eventId),
  })
  const unread = inbox.data?.filter(({ read }) => !read).length ?? 0
  const signOut = useMutation({
    mutationFn: signOutParticipant,
    onSuccess: () => {
      replaceSession(null)
      navigate(participantPaths.home, { replace: true })
    },
  })

  const handleSignOut = useCallback(() => {
    signOut.mutate()
  }, [signOut])

  const home = session.data ? participantPaths.switcher : participantPaths.home
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link className={styles.brand} to={home}>
            Identiko <span>Participant portal</span>
          </Link>
          {session.data && (
            <div className={styles.account}>
              <nav className={styles.nav} aria-label="Participant account">
                <Link to={participantPaths.profile}>Profile</Link>
                <Link
                  to={participantPaths.notifications}
                  aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}>
                  Notifications
                  {unread > 0 && (
                    <span className={styles.badge} aria-hidden="true">
                      {unread}
                    </span>
                  )}
                </Link>
              </nav>
              <Button
                type="button"
                variant="outline"
                disabled={signOut.isPending}
                onClick={handleSignOut}>
                Sign out
              </Button>
            </div>
          )}
        </div>
        {session.data && eventName.data && (
          <nav className={styles.eventContext} aria-label="Current hackathon">
            <Link to={participantPaths.switcher}>All hackathons</Link>
            <span aria-hidden="true">/</span>
            <strong>{eventName.data}</strong>
          </nav>
        )}
      </header>
      <Outlet />
    </div>
  )
}

export function RequireParticipant() {
  const location = useLocation()
  const session = useQuery({ queryKey: participantKeys.session, queryFn: getParticipantSession })
  if (session.isError) {
    return (
      <QueryError message="We couldn't load your participant account." onRetry={session.refetch} />
    )
  }
  if (session.isPending) {
    return (
      <p className={styles.notice} role="status">
        Loading your account…
      </p>
    )
  }
  if (!session.data) {
    const params = new URLSearchParams(location.search)
    const invite = params.get("invite")
    if (invite && location.pathname.endsWith("/apply")) {
      return (
        <Navigate to={`${participantPaths.signIn}?invite=${encodeURIComponent(invite)}`} replace />
      )
    }
    const code = params.get("code")
    const destination =
      code && location.pathname.endsWith("/apply")
        ? `${participantPaths.signIn}?code=${encodeURIComponent(code)}`
        : participantPaths.signIn
    return <Navigate to={destination} replace />
  }
  return <Outlet />
}
