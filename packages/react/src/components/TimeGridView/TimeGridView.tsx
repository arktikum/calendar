import type { CSSProperties } from 'react'

import { getMinuteOfDay, isLongEvent, MINUTES_PER_DAY, sameDay, toDateString } from '@arktikum/calendar-core'
import { useLayoutEffect, useMemo, useRef } from 'react'

import { DayRow } from '@/components/DayRow/index.ts'
import { useInteractionContext } from '@/context/index.ts'
import {
  useAutoScroll,
  useCalendar,
  useCalendarView,
  useDateFormatter,
  useDraft,
  useNow,
  useOccurrences,
} from '@/hooks/index.ts'
import { getOccurrenceSelector } from '@/utils/anchor.ts'
import { cx } from '@/utils/classNames.ts'
import { isWeekend } from '@/utils/date.ts'
import { getSlotAttributes } from '@/utils/slots.ts'

import { DayColumn } from './DayColumn.tsx'
import styles from './TimeGridView.module.css'

const MAX_ALL_DAY_LANES = 4
const HOURS = Array.from({ length: 24 }, (_, hour) => new Date(2026, 0, 1, hour))
const WORKDAY_START_MINUTE = 8 * 60
/** Labels of the hours are a bit above their lines */
const HOUR_LABEL_OFFSET = 12

/**
 * Day and week views
 */
export function TimeGridView() {
  const controller = useCalendar()
  const { visibleDays } = useCalendarView()
  const occurrences = useOccurrences()
  const format = useDateFormatter()
  const now = useNow()
  const draft = useDraft()
  const { isDragging, startCreate, createAt } = useInteractionContext()

  const scrollRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const columnsRef = useRef<HTMLDivElement>(null)
  useAutoScroll(scrollRef, headerRef, isDragging)

  const { longOccurrences, shortOccurrences } = useMemo(
    () => ({
      longOccurrences: occurrences.filter(isLongEvent),
      shortOccurrences: occurrences.filter((occurrence) => !isLongEvent(occurrence)),
    }),
    [occurrences]
  )

  useLayoutEffect(() => {
    const [scroll, header, columns] = [scrollRef.current, headerRef.current, columnsRef.current]
    if (!scroll || !header || !columns) return

    const minuteHeight = columns.offsetHeight / MINUTES_PER_DAY
    const current = new Date()
    const isTodayVisible = controller.visibleDays.some((day) => sameDay(day, current))
    const visibleMinutes = (scroll.clientHeight - header.offsetHeight) / minuteHeight
    const minute = isTodayVisible ? getFirstMinute(getMinuteOfDay(current), visibleMinutes) : WORKDAY_START_MINUTE
    scroll.scrollTop = minute * minuteHeight - HOUR_LABEL_OFFSET
  }, [controller])

  // An event created with a button may be out of sight
  const newEventId = draft && !draft.occurrence && !isDragging ? draft.event.id : undefined
  useLayoutEffect(() => {
    if (newEventId === undefined) return

    const element = scrollRef.current?.querySelector(getOccurrenceSelector(String(newEventId)))
    element?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [newEventId])

  return (
    <div
      ref={scrollRef}
      className={styles.scroll}
    >
      <div
        className={styles.grid}
        style={{ '--day-count': visibleDays.length } as CSSProperties}
      >
        <div
          ref={headerRef}
          className={styles.header}
        >
          <div className={styles.corner} />
          <div className={styles.headings}>
            {visibleDays.map((day) => (
              <div
                key={toDateString(day)}
                className={cx(styles.heading, sameDay(day, now) && styles.today)}
              >
                {format.weekday(day, 'short')}
                <button
                  type="button"
                  className={styles.dayNumber}
                  aria-label={format.fullDate(day)}
                  onClick={() => controller.goToDate(day, 'day')}
                >
                  {day.getDate()}
                </button>
              </div>
            ))}
          </div>
          <div className={styles.corner}>All day</div>
          <div className={styles.allDay}>
            <div className={styles.allDayDays}>
              {visibleDays.map((day) => (
                <div
                  key={toDateString(day)}
                  {...getSlotAttributes(day)}
                  className={cx(styles.cell, isWeekend(day) && styles.weekend)}
                  onPointerDown={startCreate}
                  onClick={createAt}
                />
              ))}
            </div>
            <DayRow
              days={visibleDays}
              occurrences={longOccurrences}
              maxLanes={MAX_ALL_DAY_LANES}
            />
          </div>
        </div>
        <div className={styles.hours}>
          {HOURS.map((hour) => (
            <div
              key={hour.getHours()}
              className={styles.hour}
            >
              <span>{format.hour(hour)}</span>
            </div>
          ))}
        </div>
        <div
          ref={columnsRef}
          className={styles.columns}
        >
          {visibleDays.map((day) => (
            <DayColumn
              key={toDateString(day)}
              day={day}
              occurrences={shortOccurrences}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Shows the working hours, unless the current time doesn't fit in the view together with them */
function getFirstMinute(currentMinute: number, visibleMinutes: number): number {
  const latest = Math.min(WORKDAY_START_MINUTE, currentMinute - 60)
  return Math.max(latest, currentMinute + 60 - visibleMinutes)
}
