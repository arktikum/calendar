import { Checkbox } from '@arktikum/components-react'

import { useCalendar, useCategories } from '@/hooks/index.ts'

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
        <Checkbox
          key={id}
          className={styles.category}
          indicatorColor={color}
          checked={!controller.isCategoryHidden(id)}
          onChange={(e) => controller.setCategoryHidden(id, !e.target.checked)}
        >
          {title}
        </Checkbox>
      ))}
    </div>
  )
}
