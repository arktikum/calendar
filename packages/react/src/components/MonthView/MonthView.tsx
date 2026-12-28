import type { IEventOccurrence } from '@arktikum/calendar-core'

import { getMonthWeeks, sameDay, toDateString } from '@arktikum/calendar-core'
import { useMemo, useRef } from 'react'

import { DayRow } from '@/components/DayRow/index.ts'
import { LANE_HEIGHT } from '@/components/Event/index.ts'
import { useInteractionContext } from '@/context/index.ts'
import {
  useCalendar,
  useCalendarView,
  useDateFormatter,
  useElementHeight,
  useNow,
  useOccurrences,
} from '@/hooks/index.ts'
import { cx } from '@/utils/classNames.ts'
import { isWeekend } from '@/utils/date.ts'
import { getSlotAttributes } from '@/utils/slots.ts'

import styles from './MonthView.module.css'

const DAY_HEADER_HEIGHT = 30
/** Every day has a place for at least one event and the number of hidden ones */
const MIN_WEEK_HEIGHT = DAY_HEADER_HEIGHT + 2 * LANE_HEIGHT

export function MonthView() {
  const { date, config } = useCalendarView()
  const occurrences = useOccurrences()
  const format = useDateFormatter()
  const weeksRef = useRef<HTMLDivElement>(null)
  const height = useElementHeight(weeksRef)

  const weeks = useMemo(() => getMonthWeeks(date, config), [date, config])
  const weekHeight = Math.max(MIN_WEEK_HEIGHT, height / weeks.length)

  return (
    <div className={styles.month}>
      <div className={styles.weekdays}>
        {weeks[0]?.map((day) => (
          <div
            key={day.getDay()}
            className={styles.weekday}
          >
            {format.weekday(day, 'short')}
          </div>
        ))}
      </div>
      <div
        ref={weeksRef}
        className={styles.weeks}
      >
        {weeks.map((days) => (
          <Week
            key={toDateString(days[0]!)}
            days={days}
            month={date.getMonth()}
            occurrences={occurrences}
            maxLanes={Math.floor((weekHeight - DAY_HEADER_HEIGHT) / LANE_HEIGHT)}
          />
        ))}
      </div>
    </div>
  )
}

interface WeekProps {
  days: readonly Date[]
  month: number
  occurrences: readonly IEventOccurrence[]
  maxLanes: number
}

function Week({ days, month, occurrences, maxLanes }: WeekProps) {
  const controller = useCalendar()
  const format = useDateFormatter()
  const now = useNow()
  const { startCreate, createAt } = useInteractionContext()

  return (
    <div
      className={styles.week}
      style={{ minHeight: MIN_WEEK_HEIGHT }}
    >
      <div className={styles.days}>
        {days.map((day) => (
          <div
            key={toDateString(day)}
            {...getSlotAttributes(day)}
            className={cx(
              styles.day,
              isWeekend(day) && styles.weekend,
              day.getMonth() !== month && styles.outside,
              sameDay(day, now) && styles.today
            )}
            onPointerDown={startCreate}
            onClick={createAt}
          >
            <button
              type="button"
              className={cx(styles.dayNumber, day.getDate() === 1 && styles.withMonth)}
              aria-label={format.fullDate(day)}
              onClick={() => controller.goToDate(day, 'day')}
            >
              {day.getDate() === 1 ? format.monthDay(day) : day.getDate()}
            </button>
          </div>
        ))}
      </div>
      <div
        className={styles.events}
        style={{ top: DAY_HEADER_HEIGHT }}
      >
        <DayRow
          days={days}
          occurrences={occurrences}
          maxLanes={maxLanes}
        />
      </div>
    </div>
  )
}
