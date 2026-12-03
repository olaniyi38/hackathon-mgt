import { useCallback, useEffect, useState, type MouseEvent } from "react"
import { ArrowRight, Check, Layers } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { useSession } from "~/context/SessionContext"
import { getRoleHomePath } from "~/features/people/permissions"
import type { MemberRole } from "~/features/people/types"

import WorkspacePreview from "./components/WorkspacePreview"
import { HERO_HIGHLIGHTS, ROLE_OFFERINGS, WORKFLOW_STAGES, type PreviewRole } from "./content"
import styles from "./styles.module.css"

const LANDING_PAGE_TITLE = "Identiko | Hackathon management platform"
const DEFAULT_DOCUMENT_TITLE = "Identiko"
const STAFF_ROLES: MemberRole[] = ["admin", "organizer", "judge"]

/**
 * Narrows a dataset role string to a staff member role.
 * @param value - Raw dataset attribute value.
 * @return The matching MemberRole or undefined.
 */
function parseStaffRole(value: string | undefined): MemberRole | undefined {
  return STAFF_ROLES.find((role) => role === value)
}

export default function Landing() {
  const session = useSession()
  const navigate = useNavigate()
  const [activePreview, setActivePreview] = useState<PreviewRole>("organizer")
  const workspacePath = getRoleHomePath(session.role)

  useEffect(() => {
    document.title = LANDING_PAGE_TITLE
    return () => {
      document.title = DEFAULT_DOCUMENT_TITLE
    }
  }, [])

  const handleOpenDestination = useCallback(
    (path: string, staffRole?: MemberRole) => {
      if (staffRole && staffRole !== session.role) {
        session.setRole(staffRole)
        return
      }
      navigate(path)
    },
    [navigate, session],
  )

  const handleRoleActionClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const targetPath = event.currentTarget.dataset.path
      if (!targetPath) {
        return
      }
      const staffRole = parseStaffRole(event.currentTarget.dataset.staffRole)
      handleOpenDestination(targetPath, staffRole)
    },
    [handleOpenDestination],
  )

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              <Layers size={18} />
            </span>
            <span>Identiko</span>
          </Link>

          <nav className={styles.navLinks} aria-label="Primary">
            <a href="#workflow" className={styles.navLink}>
              How it works
            </a>
            <a href="#roles" className={styles.navLink}>
              Who it serves
            </a>
          </nav>

          <div className={styles.headerActions}>
            <Link to="/join" className={styles.ghostAction}>
              Join an event
            </Link>
            <Link to={workspacePath} className={styles.primaryAction}>
              Open workspace
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="landing-hero-title">
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <div className={styles.liveTag}>
                <span className={styles.liveDot} aria-hidden="true" />
                <span>End-to-end hackathon operations</span>
              </div>

              <h1 id="landing-hero-title" className={styles.heroTitle}>
                Run hackathons from event code to final score.
              </h1>

              <p className={styles.heroLead}>
                Identiko replaces scattered forms, team spreadsheets, and manual judging sheets with
                one connected workspace for organizers, participants, and judges.
              </p>

              <div className={styles.heroCtas}>
                <Link to={workspacePath} className={styles.heroPrimaryBtn}>
                  <span>Open workspace</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/join" className={styles.heroSecondaryBtn}>
                  Join with an event code
                </Link>
                <Link to="/participant" className={styles.heroInlineLink}>
                  Participant portal
                </Link>
              </div>

              <ul className={styles.highlightList}>
                {HERO_HIGHLIGHTS.map((highlight) => (
                  <li key={highlight} className={styles.highlightItem}>
                    <Check size={16} className={styles.highlightIcon} aria-hidden="true" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <WorkspacePreview
              activeRole={activePreview}
              onSelectRole={setActivePreview}
              onOpenDestination={handleOpenDestination}
            />
          </div>
        </section>

        <section id="workflow" className={styles.section} aria-labelledby="workflow-heading">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 id="workflow-heading" className={styles.sectionTitle}>
                One connected lifecycle, zero spreadsheet handoffs
              </h2>
              <p className={styles.sectionLead}>
                Every event starts with a clear setup and carries the same verified data through
                applications, team formation, submissions, and judging.
              </p>
            </div>

            <ol className={styles.stageGrid}>
              {WORKFLOW_STAGES.map((stage) => (
                <li key={stage.step} className={styles.stageCard}>
                  <span className={styles.stageStep}>{stage.step}</span>
                  <h3 className={styles.stageTitle}>{stage.title}</h3>
                  <p className={styles.stageSummary}>{stage.summary}</p>
                  <p className={styles.stageDetail}>{stage.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="roles" className={styles.sectionAlt} aria-labelledby="roles-heading">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 id="roles-heading" className={styles.sectionTitle}>
                Focused views for every role at the table
              </h2>
              <p className={styles.sectionLead}>
                Each person sees only the controls and decisions relevant to their work—no crowded
                menus, no accidental edits.
              </p>
            </div>

            <div className={styles.roleGrid}>
              {ROLE_OFFERINGS.map((role) => {
                const cardClass =
                  role.id === activePreview
                    ? `${styles.roleCard} ${styles.roleCardFeatured}`
                    : styles.roleCard
                return (
                  <article key={role.id} className={cardClass}>
                    <div>
                      <p className={styles.roleAudience}>{role.audience}</p>
                      <h3 className={styles.roleTitle}>{role.title}</h3>
                    </div>
                    <p className={styles.roleDescription}>{role.description}</p>
                    <ul className={styles.capabilityList}>
                      {role.capabilities.map((capability) => (
                        <li key={capability} className={styles.capabilityItem}>
                          <Check size={15} className={styles.capabilityIcon} aria-hidden="true" />
                          <span>{capability}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className={styles.roleCta}
                      data-path={role.targetPath}
                      data-staff-role={role.staffRole}
                      onClick={handleRoleActionClick}>
                      <span>{role.ctaLabel}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className={styles.bannerSection} aria-labelledby="cta-banner-heading">
          <div className={styles.container}>
            <div className={styles.banner}>
              <div className={styles.bannerCopy}>
                <h2 id="cta-banner-heading" className={styles.bannerTitle}>
                  Ready to launch an event or join a team?
                </h2>
                <p className={styles.bannerLead}>
                  Step straight into the organizer dashboard, open your judging queue, or enter an
                  event code to start building.
                </p>
              </div>
              <div className={styles.bannerActions}>
                <Link to={workspacePath} className={styles.bannerPrimary}>
                  <span>Launch workspace</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/join" className={styles.bannerSecondary}>
                  Enter an event code
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerInner}`}>
          <div className={styles.footerBrand}>
            <span className={styles.footerName}>Identiko</span>
            <span className={styles.footerNote}>
              Hackathon operations for organizers, builders, and judges.
            </span>
          </div>
          <nav className={styles.footerLinks} aria-label="Footer">
            <Link to={workspacePath} className={styles.footerLink}>
              Workspace
            </Link>
            <Link to="/participant" className={styles.footerLink}>
              Participant portal
            </Link>
            <Link to="/join" className={styles.footerLink}>
              Join with code
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
