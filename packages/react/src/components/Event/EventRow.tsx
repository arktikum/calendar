import type { IEventOccurrence } from '@arktikum/calendar-core'

import { getLastDay, isLongEvent, sameDay } from '@arktikum/calendar-core'

import type { DateFormatter } from '@/utils/dateFormatter.ts'

import { cx } from '@/utils/classNames.ts'
import { getColorStyle, getEventName } from '@/utils/event.ts'

import styles from './Event.module.css'
import { useEventProps } from './useEventProps.ts'

export interface EventRowProps {
  occurrence: IEventOccurrence
  day: Date
  color: string
  isMuted: boolean
  format: DateFormatter
  isActive: boolean
  isDraggable?: boolean
  timeClassName?: string
}

/**
 * An event in a list of events of one day
 */
export function EventRow({
  occurrence,
  day,
  color,
  isMuted,
  format,
  isActive,
  isDraggable,
  timeClassName,
}: EventRowProps) {
  const eventProps = useEventProps(occurrence, isDraggable ? { day, minute: null } : undefined)

  return (
    <div
      {...eventProps}
      className={cx(styles.event, styles.row, isMuted && styles.muted, isActive && styles.active)}
      style={getColorStyle(color)}
    >
      <span className={styles.dot} />
      <span className={cx(styles.rowTime, timeClassName)}>{formatTime(occurrence, day, format)}</span>
      <span className={styles.rowName}>{getEventName(occurrence.event)}</span>
      <span className={styles.rowLocation}>{occurrence.event.location}</span>
    </div>
  )
}

function formatTime(occurrence: IEventOccurrence, day: Date, format: DateFormatter): string {
  const { startDate, endDate, allDay } = occurrence
  if (allDay) return 'All day'
  if (!isLongEvent(occurrence)) return format.timeRange(occurrence)

  if (sameDay(startDate, day)) return `From ${format.time(startDate)}`
  return sameDay(getLastDay(occurrence), day) ? `Until ${format.time(endDate)}` : 'All day'
}
