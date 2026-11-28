import type { JudgingCriterion } from "~/features/events/types"

import styles from "./styles.module.css"

interface CriteriaListProps {
  criteria: JudgingCriterion[]
}

export default function CriteriaList({ criteria }: CriteriaListProps) {
  return (
    <ul className={styles.list}>
      {criteria.map((criterion) => (
        <li key={criterion.id} className={styles.row}>
          <div className={styles.text}>
            <span className={styles.name}>{criterion.name}</span>
            {criterion.description && (
              <span className={styles.description}>{criterion.description}</span>
            )}
          </div>
          <span className={styles.meta}>max {criterion.maxScore}</span>
          <span className={styles.meta}>{criterion.weight}%</span>
        </li>
      ))}
    </ul>
  )
}
