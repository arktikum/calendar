import { useCalendar, useCategories } from '@/hooks/index.ts'
import { getColorStyle } from '@/utils/event.ts'

import styles from './CategoryList.module.css'

/**
 * Shows and hides events of the categories
 */
export function CategoryList() {
  const controller = useCalendar()
  const categories = useCategories()

  if (categories.length === 0) return null

  return (
    <div className={styles.categories}>
      <div className={styles.title}>Categories</div>
      {categories.map(({ id, title, color }) => (
        <label
          key={id}
          className={styles.category}
          style={getColorStyle(color)}
        >
          <input
            type="checkbox"
            className={styles.checkbox}
            checked={!controller.isCategoryHidden(id)}
            onChange={(e) => controller.setCategoryHidden(id, !e.target.checked)}
          />
          <span className={styles.name}>{title}</span>
        </label>
      ))}
    </div>
  )
}
