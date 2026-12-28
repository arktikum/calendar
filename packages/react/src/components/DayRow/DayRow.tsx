import type { IEventOccurrence } from '@arktikum/calendar-core'

import { layoutDayRow, limitDayRow, toDateString } from '@arktikum/calendar-core'
import { useMemo } from 'react'

import { EventBar, LANE_HEIGHT } from '@/components/Event/index.ts'
import { useInteractionContext } from '@/context/index.ts'
import { useActiveOccurrenceId, useCalendar, useDateFormatter, useDraft } from '@/hooks/index.ts'
import { getHiddenEventsAttributes } from '@/utils/anchor.ts'
import { getDraftOccurrence } from '@/utils/draft.ts'
import { getEventColor, isEventMuted } from '@/utils/event.ts'

import styles from './DayRow.module.css'

export interface DayRowProps {
  days: readonly Date[]
  occurrences: readonly IEventOccurrence[]
  maxLanes: number
}

/**
 * Events that take whole days: one week of the month view or the all-day events of the time grid
 */
export function DayRow({ days, occurrences, maxLanes }: DayRowProps) {
  const controller = useCalendar()
  const format = useDateFormatter()
  const activeId = useActiveOccurrenceId()
  const draft = useDraft()
  const { isDragging, expandDay } = useInteractionContext()

  // Events that are dragged or created must not get lost among the hidden ones
  const pinnedId = draft && (isDragging || !draft.occurrence) ? getDraftOccurrence(draft).id : undefined

  const { segments, hiddenCounts } = useMemo(
    () => limitDayRow(layoutDayRow(occurrences, days, pinnedId), days.length, maxLanes),
    [occurrences, days, pinnedId, maxLanes]
  )

  const hasHiddenEvents = hiddenCounts.some((count) => count > 0)
  const laneCount = hasHiddenEvents ? maxLanes : Math.max(0, ...segments.map(({ lane }) => lane + 1))

  return (
    <div
      className={styles.row}
      style={{ height: laneCount * LANE_HEIGHT }}
    >
      {segments.map((segment) => (
        <EventBar
          key={segment.occurrence.id}
          {...segment}
          dayCount={days.length}
          color={getEventColor(controller, segment.occurrence.event)}
          isMuted={isEventMuted(controller, segment.occurrence.event)}
          format={format}
          isActive={segment.occurrence.id === activeId}
        />
      ))}
      {days.map((day, index) => {
        const hiddenCount = hiddenCounts[index] ?? 0
        return hiddenCount === 0 ? null : (
          <button
            key={toDateString(day)}
            type="button"
            {...getHiddenEventsAttributes(day)}
            className={styles.more}
            style={{
              top: (maxLanes - 1) * LANE_HEIGHT,
              left: `${(index / days.length) * 100}%`,
              width: `${100 / days.length}%`,
              height: LANE_HEIGHT - 3,
            }}
            onClick={() => expandDay(day)}
          >
            +{hiddenCount}
            <span className={styles.label}> more</span>
          </button>
        )
      })}
    </div>
  )
}
