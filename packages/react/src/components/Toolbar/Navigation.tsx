import { Button, ChevronIcon, IconButton } from '@arktikum/components-react'

import { useCalendar, useCalendarView, useDateFormatter } from '@/hooks/index.ts'
import { cx } from '@/utils/classNames.ts'

import styles from './Toolbar.module.css'

/**
 * Shows the current dates and goes to other ones
 */
export function Navigation() {
  const controller = useCalendar()
  const { view, date, visibleDays } = useCalendarView()
  const format = useDateFormatter()

  return (
    <div className={styles.navigation}>
      <Button onClick={() => controller.goToToday()}>Today</Button>
      <IconButton
        title="Previous"
        aria-label="Previous"
        onClick={() => controller.goToPrevious()}
      >
        <ChevronIcon className={styles.arrow} />
      </IconButton>
      <IconButton
        title="Next"
        aria-label="Next"
        onClick={() => controller.goToNext()}
      >
        <ChevronIcon className={cx(styles.arrow, styles.next)} />
      </IconButton>
      <h2
        className={styles.title}
        aria-live="polite"
      >
        {format.title(view, date, visibleDays)}
      </h2>
    </div>
  )
}
