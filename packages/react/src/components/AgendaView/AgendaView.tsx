import { compareOccurrences, isOnDay, sameDay, toDateString } from '@arktikum/calendar-core'
import { EmptyPlaceholder } from '@arktikum/components-react'
import { useMemo } from 'react'

import { EventRow } from '@/components/Event/index.ts'
import {
  useActiveOccurrenceId,
  useCalendar,
  useCalendarView,
  useDateFormatter,
  useNow,
  useOccurrences,
} from '@/hooks/index.ts'
import { cx } from '@/utils/classNames.ts'
import { getEventColor, isEventMuted } from '@/utils/event.ts'

import styles from './AgendaView.module.css'

export function AgendaView() {
  const controller = useCalendar()
  const { visibleDays } = useCalendarView()
  const occurrences = useOccurrences()
  const activeId = useActiveOccurrenceId()
  const format = useDateFormatter()
  const now = useNow()

  const days = useMemo(() => {
    const sorted = occurrences.toSorted(compareOccurrences)
    return visibleDays
      .map((day) => ({ day, occurrences: sorted.filter((occurrence) => isOnDay(occurrence, day)) }))
      .filter(({ occurrences }) => occurrences.length > 0)
  }, [occurrences, visibleDays])

  return (
    <div className={styles.agenda}>
      {days.length === 0 && <EmptyPlaceholder>No events</EmptyPlaceholder>}
      {days.map(({ day, occurrences }) => (
        <div
          key={toDateString(day)}
          className={cx(styles.day, sameDay(day, now) && styles.today)}
        >
          <button
            type="button"
            className={styles.heading}
            aria-label={format.fullDate(day)}
            onClick={() => controller.goToDate(day, 'day')}
          >
            <span className={styles.dayNumber}>{day.getDate()}</span>
            {format.shortMonth(day)}, {format.weekday(day, 'short')}
          </button>
          <div className={styles.events}>
            {occurrences.map((occurrence) => (
              <EventRow
                key={occurrence.id}
                occurrence={occurrence}
                day={day}
                color={getEventColor(controller, occurrence.event)}
                isMuted={isEventMuted(controller, occurrence.event)}
                format={format}
                isActive={occurrence.id === activeId}
                timeClassName={styles.time}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
