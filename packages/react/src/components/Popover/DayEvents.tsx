import { compareOccurrences, isOnDay } from '@arktikum/calendar-core'
import { IconButton } from '@arktikum/components-react'

import { EventRow } from '@/components/Event/index.ts'
import { CloseIcon } from '@/components/icons/index.ts'
import { useActiveOccurrenceId, useCalendar, useDateFormatter, useOccurrences } from '@/hooks/index.ts'
import { getEventColor, isEventMuted } from '@/utils/event.ts'

import styles from './DayEvents.module.css'

export interface DayEventsProps {
  day: Date
  onClose: () => void
}

/**
 * All events of a day when they don't fit in the view
 */
export function DayEvents({ day, onClose }: DayEventsProps) {
  const controller = useCalendar()
  const occurrences = useOccurrences()
  const activeId = useActiveOccurrenceId()
  const format = useDateFormatter()

  return (
    <>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.title}
          onClick={() => controller.goToDate(day, 'day')}
        >
          {format.fullDate(day)}
        </button>
        <IconButton
          title="Close"
          aria-label="Close"
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>
      </div>
      <div className={styles.events}>
        {occurrences
          .filter((occurrence) => isOnDay(occurrence, day))
          .toSorted(compareOccurrences)
          .map((occurrence) => (
            <EventRow
              key={occurrence.id}
              occurrence={occurrence}
              day={day}
              color={getEventColor(controller, occurrence.event)}
              isMuted={isEventMuted(controller, occurrence.event)}
              format={format}
              isActive={occurrence.id === activeId}
              isDraggable
            />
          ))}
      </div>
    </>
  )
}
