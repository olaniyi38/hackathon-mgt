import { Outlet } from "react-router"

import Header from "./components/Header"
import Sidebar from "./components/Sidebar"
import styles from "./styles.module.css"

export default function AppLayout() {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Sidebar />
      </aside>
      <div className={styles.main}>
        <Header />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
