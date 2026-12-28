import type { IEventOccurrence } from '@arktikum/calendar-core'

import { getMinuteOfDay, layoutTimeGrid, MINUTES_PER_DAY, sameDay } from '@arktikum/calendar-core'
import { useMemo } from 'react'

import { EventBlock } from '@/components/Event/index.ts'
import { useInteractionContext } from '@/context/index.ts'
import { useActiveOccurrenceId, useCalendar, useDateFormatter, useNow } from '@/hooks/index.ts'
import { cx } from '@/utils/classNames.ts'
import { isWeekend } from '@/utils/date.ts'
import { getEventColor, isEventMuted } from '@/utils/event.ts'
import { getSlotAttributes } from '@/utils/slots.ts'

import styles from './TimeGridView.module.css'

export interface DayColumnProps {
  day: Date
  occurrences: readonly IEventOccurrence[]
}

export function DayColumn({ day, occurrences }: DayColumnProps) {
  const controller = useCalendar()
  const format = useDateFormatter()
  const activeId = useActiveOccurrenceId()
  const now = useNow()
  const { startCreate, createAt } = useInteractionContext()

  const segments = useMemo(() => layoutTimeGrid(occurrences, day), [occurrences, day])
  const isToday = sameDay(day, now)

  return (
    <div
      {...getSlotAttributes(day, true)}
      className={cx(styles.column, isWeekend(day) && styles.weekend, isToday && styles.today)}
      onPointerDown={startCreate}
      onClick={createAt}
    >
      <div className={styles.events}>
        {segments.map((segment) => (
          <EventBlock
            key={segment.occurrence.id}
            {...segment}
            color={getEventColor(controller, segment.occurrence.event)}
            isMuted={isEventMuted(controller, segment.occurrence.event)}
            format={format}
            isActive={segment.occurrence.id === activeId}
          />
        ))}
      </div>
      {isToday && (
        <div
          className={styles.now}
          style={{ top: `${(getMinuteOfDay(now) / MINUTES_PER_DAY) * 100}%` }}
        />
      )}
    </div>
  )
}
