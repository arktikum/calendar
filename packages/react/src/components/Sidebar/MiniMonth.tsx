import { addDays, addMonths, sameDay, startOfMonth, startOfWeek, toDateString } from '@arktikum/calendar-core'
import { ChevronIcon, IconButton } from '@arktikum/components-react'
import { useEffect, useMemo, useState } from 'react'

import { useCalendar, useCalendarView, useDateFormatter, useNow } from '@/hooks/index.ts'
import { cx } from '@/utils/classNames.ts'

import styles from './MiniMonth.module.css'

/** Six weeks are enough for any month, so the height never changes */
const DAY_COUNT = 6 * 7

/**
 * A small month to look at the dates and to go to any of them
 */
export function MiniMonth() {
  const controller = useCalendar()
  const { view, date, visibleDays, config } = useCalendarView()
  const format = useDateFormatter()
  const now = useNow()
  const [month, setMonth] = useState(() => startOfMonth(date))

  useEffect(() => setMonth(startOfMonth(date)), [date])

  const days = useMemo(() => {
    const firstDay = startOfWeek(month, config.weekStartsOn)
    return Array.from({ length: DAY_COUNT }, (_, index) => addDays(firstDay, index))
  }, [month, config.weekStartsOn])

  // In the month view, almost all days would be highlighted
  const [firstDay, lastDay] = view === 'month' ? [date, date] : [visibleDays[0]!, visibleDays.at(-1)!]
  const isHighlighted = (day: Date) => day >= firstDay && day <= lastDay

  return (
    <div className={styles.month}>
      <div className={styles.header}>
        <span className={styles.title}>{format.month(month)}</span>
        <IconButton
          title="Previous month"
          aria-label="Previous month"
          onClick={() => setMonth(addMonths(month, -1))}
        >
          <ChevronIcon className={styles.arrow} />
        </IconButton>
        <IconButton
          title="Next month"
          aria-label="Next month"
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <ChevronIcon className={cx(styles.arrow, styles.next)} />
        </IconButton>
      </div>
      <div className={styles.grid}>
        {days.slice(0, 7).map((day) => (
          <span
            key={day.getDay()}
            className={styles.weekday}
          >
            {format.weekday(day, 'narrow')}
          </span>
        ))}
        {days.map((day) => (
          <button
            key={toDateString(day)}
            type="button"
            className={cx(
              styles.day,
              day.getMonth() !== month.getMonth() && styles.outside,
              isHighlighted(day) && styles.highlighted,
              sameDay(day, firstDay) && styles.first,
              sameDay(day, lastDay) && styles.last,
              sameDay(day, now) && styles.today
            )}
            aria-label={format.fullDate(day)}
            aria-current={sameDay(day, now) ? 'date' : undefined}
            onClick={() => controller.goToDate(day)}
          >
            <span>{day.getDate()}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
