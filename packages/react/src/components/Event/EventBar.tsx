import type { IDayRowSegment } from '@arktikum/calendar-core'

import { isLongEvent } from '@arktikum/calendar-core'
import { memo } from 'react'

import type { DateFormatter } from '@/utils/dateFormatter.ts'

import { useCalendarContext } from '@/context/index.ts'
import { cx } from '@/utils/classNames.ts'
import { getColorStyle } from '@/utils/event.ts'

import styles from './Event.module.css'
import { EventContent } from './EventContent.tsx'
import { ResizeHandle } from './ResizeHandle.tsx'
import { useEventProps } from './useEventProps.ts'

export const LANE_HEIGHT = 24
const BAR_HEIGHT = 21
const BAR_MARGIN = 3

export interface EventBarProps extends IDayRowSegment {
  dayCount: number
  color: string
  isMuted: boolean
  format: DateFormatter
  isActive: boolean
}

/**
 * An event in a row of days
 */
export const EventBar = memo(function EventBar({
  occurrence,
  startIndex,
  span,
  lane,
  isStart,
  isEnd,
  dayCount,
  color,
  isMuted,
  format,
  isActive,
}: EventBarProps) {
  const { controller, components } = useCalendarContext()
  const eventProps = useEventProps(occurrence)
  const Content = components?.EventContent ?? EventContent

  const isLong = isLongEvent(occurrence)
  const isResizable = isLong && controller.isResizable(occurrence.event)
  const marginLeft = isStart ? BAR_MARGIN : 0
  const marginRight = isEnd ? BAR_MARGIN : 0

  return (
    <div
      {...eventProps}
      className={cx(
        styles.event,
        styles.bar,
        isLong ? styles.long : styles.short,
        !isStart && styles.continuesBefore,
        !isEnd && styles.continuesAfter,
        isMuted && styles.muted,
        isActive && styles.active
      )}
      style={{
        ...getColorStyle(color),
        top: lane * LANE_HEIGHT,
        left: `calc(${(startIndex / dayCount) * 100}% + ${marginLeft}px)`,
        width: `calc(${(span / dayCount) * 100}% - ${marginLeft + marginRight}px)`,
        height: BAR_HEIGHT,
      }}
    >
      <Content
        occurrence={occurrence}
        time={occurrence.allDay || !isStart ? undefined : format.time(occurrence.startDate)}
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
