import type { ITimeGridSegment } from '@arktikum/calendar-core'

import { MINUTES_PER_DAY } from '@arktikum/calendar-core'
import { memo } from 'react'

import type { DateFormatter } from '@/utils/dateFormatter.ts'

import { useCalendarContext } from '@/context/index.ts'
import { cx } from '@/utils/classNames.ts'
import { getColorStyle } from '@/utils/event.ts'

import styles from './Event.module.css'
import { EventContent } from './EventContent.tsx'
import { ResizeHandle } from './ResizeHandle.tsx'
import { useEventProps } from './useEventProps.ts'

/** The name and the time don't fit one under another in a shorter event */
const MIN_TWO_LINES_MINUTES = 45

export interface EventBlockProps extends ITimeGridSegment {
  color: string
  isMuted: boolean
  format: DateFormatter
  isActive: boolean
}

/**
 * An event in the time grid
 */
export const EventBlock = memo(function EventBlock({
  occurrence,
  startMinute,
  endMinute,
  column,
  columnSpan,
  columnCount,
  isStart,
  isEnd,
  color,
  isMuted,
  format,
  isActive,
}: EventBlockProps) {
  const { controller, components } = useCalendarContext()
  const eventProps = useEventProps(occurrence)
  const Content = components?.EventContent ?? EventContent

  const isResizable = controller.isResizable(occurrence.event)
  const isCompact = endMinute - startMinute < MIN_TWO_LINES_MINUTES
  const toPercent = (minutes: number) => `${(minutes / MINUTES_PER_DAY) * 100}%`

  return (
    <div
      {...eventProps}
      className={cx(
        styles.event,
        styles.block,
        isCompact && styles.compact,
        !isStart && styles.continuesBefore,
        !isEnd && styles.continuesAfter,
        isMuted && styles.muted,
        isActive && styles.active
      )}
      style={{
        ...getColorStyle(color),
        top: toPercent(startMinute),
        height: `calc(${toPercent(endMinute - startMinute)} - 1px)`,
        left: `${(column / columnCount) * 100}%`,
        width: `calc(${(columnSpan / columnCount) * 100}% - 1px)`,
      }}
    >
      <Content
        occurrence={occurrence}
        time={isCompact ? format.time(occurrence.startDate) : format.timeRange(occurrence)}
      />
      {isResizable && isStart && (
        <ResizeHandle
          occurrence={occurrence}
          edge="start"
        />
      )}
      {isResizable && isEnd && (
        <ResizeHandle
          occurrence={occurrence}
          edge="end"
        />
      )}
    </div>
  )
})
