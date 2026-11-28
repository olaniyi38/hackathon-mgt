import { isRouteErrorResponse, useRouteError } from "react-router"

import styles from "./styles.module.css"

const DEFAULT_TITLE = "Oops!"
const DEFAULT_DETAILS = "An unexpected error occurred."
const NOT_FOUND_STATUS = 404

/**
 * Turns a thrown route error into the text shown to the user.
 * @param error - Value thrown while matching or rendering a route.
 * @return Title, details and, in development only, the stack trace.
 */
function describeRouteError(error: unknown) {
  if (isRouteErrorResponse(error)) {
    if (error.status === NOT_FOUND_STATUS) {
      return { title: "404", details: "The requested page could not be found." }
    }

    return { title: "Error", details: error.statusText || DEFAULT_DETAILS }
  }

  if (import.meta.env.DEV && error instanceof Error) {
    return { title: DEFAULT_TITLE, details: error.message, stack: error.stack }
  }

  return { title: DEFAULT_TITLE, details: DEFAULT_DETAILS }
}

export default function RouteErrorBoundary() {
  const error = useRouteError()
  const { title, details, stack } = describeRouteError(error)

  return (
    <main className={styles.page}>
      <h1>{title}</h1>
      <p>{details}</p>
      {stack && (
        <pre className={styles.stack}>
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
