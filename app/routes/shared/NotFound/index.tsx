import { Link } from "react-router"

import styles from "./styles.module.css"

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Page not found</h1>
      <p className={styles.description}>The page you are looking for does not exist.</p>
      <Link to="/" className={styles.button}>
        Back to home
      </Link>
    </main>
  )
}
