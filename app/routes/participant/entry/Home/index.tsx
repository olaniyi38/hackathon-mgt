import { Link } from "react-router"
import styles from "../styles.module.css"

export default function ParticipantHome() {
  return (
    <main className={styles.page}>
      <div className={styles.hero}>
        <h1>Your next idea belongs here.</h1>
        <p className={styles.muted}>
          Join the challenges you&apos;ve been invited to. Build with new people.
          <br />
          Keep every hackathon together in one account.
        </p>
        <div className={styles.actions}>
          <Link className={styles.button} to="/participant/sign-in">
            Sign in or create an account
          </Link>
          <Link className={styles.secondary} to="/join">
            I have an event code
          </Link>
        </div>
      </div>
    </main>
  )
}
